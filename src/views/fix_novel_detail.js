const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'NovelDetail.vue');
let content = fs.readFileSync(filePath, 'utf8');

// The file has some weird artifacts from failed replace
// Specifically, between the end of `deleteLorebook` and `onMounted` 
// there's a mess.

let deleteLorebookEnd = content.indexOf('const deleteLorebook = async () =>');
let nextFuncSearch = content.indexOf('}', deleteLorebookEnd);
let braceCount = 0;
let insideEnd = -1;

for (let i = deleteLorebookEnd; i < content.length; i++) {
    if (content[i] === '{') braceCount++;
    if (content[i] === '}') {
        braceCount--;
        if (braceCount === 0) {
            insideEnd = i;
            break;
        }
    }
}

const onMountedStart = content.indexOf('onMounted(() => { fetchNovelData() })');

const cleanString = `

// ── INA: Expand Lorebook Entry ──
const inaExpandLore = async () => {
  inaWorking.value = true
  try {
    const lorebookContext = lorebook.value.map(l => \`[\${l.category}] \${l.name}: \${l.description}\`).join('\\n')
    const result = await chatWithINA([
      { role: 'system', content: \`You are INA, a creative writing AI. Expand and enrich the following lorebook entry for the novel "\${novel.value.title}". 
        
Here is the existing lorebook for context:
\${lorebookContext}

Keep the existing information but add more detail, depth, and creative suggestions. Write in a clear, encyclopedic style. Reply with the expanded description only, no JSON, no extra commentary.\` },
      { role: 'user', content: \`Entry name: \${editingLore.value.name}\\nCategory: \${editingLore.value.category}\\nCurrent description: \${editingLore.value.description || '(empty)'}\` }
    ])
    editingLore.value.description = result
  } catch (err) {
    alert('INA error: ' + err.message)
  }
  inaWorking.value = false
}

// ── INA: Generate Lorebook Entries ──
const inaGenerateLore = async () => {
  inaWorking.value = true
  try {
    const lorebookContext = lorebook.value.map(l => \`[\${l.category}] \${l.name}: \${l.description}\`).join('\\n')
    const result = await chatWithINA([
      { role: 'system', content: \`You are INA, creating lorebook entries for the novel "\${novel.value.title}".
Synopsis: \${novel.value.synopsis}
Genres: \${(novel.value.genres || []).join(', ')}

Existing lorebook:
\${lorebookContext || '(empty)'}

The user will describe what entries to create. Create them and return ONLY a JSON array (no markdown, no code blocks):
[{"category":"Character|Location|Magic_System|Item|Lore","name":"...","description":"..."}]

Be thorough and creative.\` },
      { role: 'user', content: inaLorePrompt.value }
    ], {
      temperature: 0.5,
      response_format: { type: 'json_object' }
    })

    let entries
    try {
      const parsed = JSON.parse(result)
      entries = Array.isArray(parsed) ? parsed : parsed.entries || parsed.lorebook || [parsed]
    } catch {
      const match = result.match(/\\[[\\s\\S]*\\]/)
      entries = match ? JSON.parse(match[0]) : []
    }

    if (entries.length > 0) {
      const rows = entries.map(e => ({ novel_id: novel.value.id, category: e.category, name: e.name, description: e.description }))
      const { data } = await supabase.from('lorebooks').insert(rows).select()
      if (data) lorebook.value = [...data.reverse(), ...lorebook.value]
    }

    closeModal()
  } catch (err) {
    alert('INA error: ' + err.message)
  }
  inaWorking.value = false
}

`;

content = content.substring(0, insideEnd + 1) + cleanString + content.substring(onMountedStart);

// Let's remove any remaining modals for chapter
const modalsEnd = content.indexOf('<!-- ═══════════ MODAL: INA Chapter Writer ═══════════ -->');
if (modalsEnd !== -1) {
   let endDiv = content.indexOf('</template>', modalsEnd);
   // Not removing </template> just the text before it
   // wait, what if template close tag is right after?
   // Let's just remove the block if found
   let nextEnd = content.lastIndexOf('</div>\n  <div v-else', endDiv);
   if (nextEnd !== -1) {
       content = content.substring(0, modalsEnd) + content.substring(nextEnd);
   }
}

fs.writeFileSync(filePath, content);
console.log('Fixed NovelDetail.vue successfully.');
