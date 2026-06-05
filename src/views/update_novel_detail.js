const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'NovelDetail.vue');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Template Changes
content = content.replace(
  /<button class="btn btn-secondary" @click="openAddChapter">\+ Manual<\/button>\s*<button class="btn btn-primary" @click="openChapterWriter">✦ Ask INA to Write<\/button>/,
  `<router-link :to="\`/novel/\${novel.slug}/write?mode=manual\`" class="btn btn-secondary">+ Manual</router-link>
          <router-link :to="\`/novel/\${novel.slug}/write?mode=ina\`" class="btn btn-primary">✦ Ask INA to Write</router-link>`
);

content = content.replace(
  /@click="openChapterEditor\(chapter\)"/g,
  `@click="router.push(\`/novel/\${novel.slug}/write/\${chapter.slug}\`)"`
);

// 2. Remove Modals (Lines between 190 and 276 approx)
const modalStart = content.indexOf('<!-- ═══════════ MODAL: Chapter Editor ═══════════ -->');
const modalEnd = content.indexOf('</div>\n  <div v-else style="padding: 4rem; text-align:center; color: var(--text-muted);">Loading...</div>', modalStart);

if (modalStart !== -1 && modalEnd !== -1) {
  content = content.substring(0, modalStart) + content.substring(modalEnd);
}

// 3. Script Changes
content = content.replace(/const props = defineProps\(\['id'\]\)/, `const props = defineProps(['slug'])`);

content = content.replace(/const fetchNovelData = async \(\) => {[\s\S]*?}/, 
`const fetchNovelData = async () => {
  const { data, error } = await supabase
    .from('novels').select('*').eq('slug', props.slug).single()
  if (error) { router.push('/'); return }
  novel.value = data
  await Promise.all([fetchChapters(data.id), fetchLorebooks(data.id)])
}`);

content = content.replace(/const fetchChapters = async \(\) => {[\s\S]*?}/, 
`const fetchChapters = async (novelId) => {
  loadingChapters.value = true
  const { data } = await supabase
    .from('chapters').select('*').eq('novel_id', novelId)
    .order('chapter_number', { ascending: true })
  chapters.value = data || []
  loadingChapters.value = false
}`);

content = content.replace(/const fetchLorebooks = async \(\) => {[\s\S]*?}/, 
`const fetchLorebooks = async (novelId) => {
  loadingLorebook.value = true
  const { data } = await supabase
    .from('lorebooks').select('*').eq('novel_id', novelId)
    .order('created_at', { ascending: false })
  lorebook.value = data || []
  loadingLorebook.value = false
}`);

// Replace props.id with novel.value.id
content = content.replace(/novel_id: props\.id/g, `novel_id: novel.value.id`);

// Remove variables
content = content.replace(/const editingChapter = ref\(\{.*\}\)/, '');
content = content.replace(/const savingChapter = ref\(false\)/, '');
content = content.replace(/const savingChapterMessage = ref\(''\)/, '');
content = content.replace(/const chapterInstructions = ref\(''\)/, '');
content = content.replace(/const generatedChapter = ref\(null\)/, '');
content = content.replace(/const streamingPreview = ref\(''\)/, '');
content = content.replace(/const showChapterReasoning = ref\(false\)/, '');
content = content.replace(/const abortControllerChapter = ref\(null\)/, '');


// Remove methods
const methodsToRemove = [
  'const stopWritingChapter',
  'const openChapterEditor',
  'const openAddChapter',
  'const openChapterWriter',
  'const saveChapter',
  'const saveGeneratedChapter',
  'const inaWriteChapter'
];

methodsToRemove.forEach(method => {
  const startIdx = content.indexOf(method);
  if (startIdx !== -1) {
    let endIdx = content.indexOf('const', startIdx + 10);
    let endIdxHook = content.indexOf('onMounted', startIdx + 10);
    
    // we want the earliest 'const' or 'onMounted'
    if (endIdx === -1) endIdx = endIdxHook;
    else if (endIdxHook !== -1 && endIdxHook < endIdx) endIdx = endIdxHook;
    
    if (endIdx !== -1) {
      // Find the last '}' before endIdx
      let bracketIdx = content.lastIndexOf('}', endIdx);
      content = content.substring(0, startIdx) + content.substring(bracketIdx + 1);
    }
  }
});

// Remove unused imports (CHAPTER_..., SCHEMA_LORE_UPDATES, SCHEMA_CHAPTER_META)
content = content.replace(/, CHAPTER_UPDATE_CHARACTERS_PROMPT, CHAPTER_UPDATE_LOCATIONS_PROMPT, CHAPTER_UPDATE_OTHER_LORE_PROMPT, SCHEMA_LORE_UPDATES, SCHEMA_CHAPTER_META/g, '');


fs.writeFileSync(filePath, content, 'utf8');
console.log('Update finished.');
