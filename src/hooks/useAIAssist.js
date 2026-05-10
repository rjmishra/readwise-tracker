// useAIAssist.js
// Replace the mock implementation with a real API call to your preferred LLM.
// Supported providers: OpenAI, Anthropic, Ollama

import { useState } from 'react';

// --- Simple XOR obfuscation for API key storage ---
function getDeviceKey() {
  return (navigator.userAgent + navigator.language).slice(0, 32).padEnd(32, 'k');
}

function xorObfuscate(str, key) {
  return str
    .split('')
    .map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ key.charCodeAt(i % key.length)))
    .join('');
}

export function saveApiKey(name, value) {
  const encrypted = btoa(xorObfuscate(value, getDeviceKey()));
  localStorage.setItem(`apikey_${name}`, encrypted);
}

export function loadApiKey(name) {
  const stored = localStorage.getItem(`apikey_${name}`);
  if (!stored) return '';
  try {
    return xorObfuscate(atob(stored), getDeviceKey());
  } catch {
    return '';
  }
}

// --- Prompt builders ---
function buildSummaryPrompt(itemData, notes, highlights) {
  const notesText = (notes || [])
    .map((n, i) => `Note ${i + 1}: ${n.replace(/<[^>]+>/g, '')}`)
    .join('\n');
  const highlightsText = (highlights || [])
    .map(h => `- "${h.text}"${h.page ? ` (p.${h.page})` : ''}${h.note ? ` — ${h.note}` : ''}`)
    .join('\n');

  return `You are a research assistant. Based on the following reading material details, generate a structured Markdown summary.

## Item Details
**Title:** ${itemData.title}
**Authors:** ${(itemData.authors || []).join(', ')}
**Year:** ${itemData.year || 'Unknown'}
**Source:** ${itemData.source || 'Unknown'}
**Type:** ${itemData.type}

## My Notes
${notesText || '(No notes yet)'}

## My Highlights
${highlightsText || '(No highlights yet)'}

---
Please respond in this exact Markdown structure:

## Key Contributions
[3-5 bullet points]

## Methodology
[2-3 sentences]

## Limitations & Open Questions
[2-3 bullet points]

## Initial Thoughts
[1-2 paragraphs of personal reflection based on the notes and highlights]
`;
}

function buildDiscussionPrompt(itemData, notes, highlights) {
  return `You are a research assistant helping to prepare for an academic discussion.

**Paper/Item:** ${itemData.title} (${itemData.year || ''}) by ${(itemData.authors || []).join(', ')}

Generate 5-7 thoughtful discussion questions that probe:
- The methodology's validity
- Alternative interpretations
- Real-world applications
- Connections to other work in the field
- Potential weaknesses or gaps

Format as a numbered Markdown list.`;
}

function buildGapsPrompt(itemData, notes, highlights) {
  const highlightsText = (highlights || [])
    .map(h => `- "${h.text}"`)
    .join('\n');

  return `You are a research assistant analyzing gaps and limitations.

**Paper/Item:** ${itemData.title}
**Highlights:**
${highlightsText || '(None)'}

Based on these highlights and the nature of the research, identify:

## Research Gaps
[3-4 areas the paper doesn't address]

## Methodological Limitations
[2-3 specific limitations]

## Future Work Suggestions
[2-3 concrete next steps or follow-up studies]

Format the response in Markdown.`;
}

// --- Mock API call (replace with real implementation) ---
async function callMockLLM(prompt) {
  // Simulate network latency
  await new Promise(resolve => setTimeout(resolve, 1500));

  // Return a realistic placeholder
  return `## Key Contributions
- Introduces a novel approach to the problem domain
- Demonstrates state-of-the-art results on standard benchmarks
- Provides an open-source implementation for reproducibility

## Methodology
The authors employ a transformer-based architecture with modifications to the attention mechanism. They train on a large-scale dataset using a combination of supervised and self-supervised objectives, fine-tuning on task-specific data.

## Limitations & Open Questions
- Computational cost remains high for real-time applications
- Performance on low-resource languages is not well-studied
- Generalization to out-of-distribution data is unclear

## Initial Thoughts
This work presents an exciting direction, particularly the novel attention modifications. The benchmark results are impressive, though I'd like to see more ablation studies. The connection to prior work on sparse transformers seems underexplored and could be a fruitful direction.

> **Note:** This is a mock response. Connect a real LLM API in \`useAIAssist.js\` to generate actual summaries.`;
}

// --- Main hook ---
export default function useAIAssist() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const generate = async (variant, itemData, notes, highlights) => {
    setIsLoading(true);
    setError(null);

    let prompt;
    switch (variant) {
      case 'discussion':
        prompt = buildDiscussionPrompt(itemData, notes, highlights);
        break;
      case 'gaps':
        prompt = buildGapsPrompt(itemData, notes, highlights);
        break;
      case 'summary':
      default:
        prompt = buildSummaryPrompt(itemData, notes, highlights);
        break;
    }

    try {
      // --- REPLACE THIS WITH REAL API CALL ---
      // Example for OpenAI:
      // const apiKey = loadApiKey('openai');
      // const res = await fetch('https://api.openai.com/v1/chat/completions', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      //   body: JSON.stringify({ model: 'gpt-4o', messages: [{ role: 'user', content: prompt }] }),
      // });
      // const data = await res.json();
      // return data.choices[0].message.content;

      const result = await callMockLLM(prompt);
      return result;
    } catch (err) {
      setError(err.message || 'AI generation failed');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return { generate, isLoading, error };
}
