import { Service } from '@angular/core';

type HighlightJs = (typeof import('highlight.js/lib/core'))['default'];

/**
 * Lazy-loaded syntax highlighting for docs code blocks. Only the languages
 * used by the documentation are registered, and only after the first docs page
 * asks for them, so the initial bundle never pays for highlight.js.
 */
@Service()
export class HighlightService {
  private hljsPromise: Promise<HighlightJs> | null = null;

  async highlightAll(blocks: readonly HTMLElement[]): Promise<void> {
    const tagged = blocks.flatMap((block) => {
      const language = this.detectLanguage(block);
      return language && language !== 'mermaid' && !block.querySelector('mark')
        ? [{ block, language }]
        : [];
    });
    if (tagged.length === 0) return;

    const hljs = await this.load().catch(() => {
      this.hljsPromise = null;
      return null;
    });
    if (!hljs) return;

    for (const { block, language } of tagged) {
      if (!block.isConnected || !hljs.getLanguage(language)) continue;
      try {
        const result = hljs.highlight(block.textContent ?? '', { language });
        block.innerHTML = result.value;
      } catch {
        // Leave the block as plain text when highlighting fails.
      }
    }
  }

  private detectLanguage(block: HTMLElement): string | null {
    for (const className of block.classList) {
      if (className.startsWith('language-')) {
        return className.slice('language-'.length).toLowerCase();
      }
    }
    return null;
  }

  private load(): Promise<HighlightJs> {
    this.hljsPromise ??= this.loadHighlightJs();
    return this.hljsPromise;
  }

  private async loadHighlightJs(): Promise<HighlightJs> {
    const hljs = (await import('highlight.js/lib/core')).default;
    const [bash, ini, json, powershell, plaintext, yaml] = await Promise.all([
      import('highlight.js/lib/languages/bash'),
      import('highlight.js/lib/languages/ini'),
      import('highlight.js/lib/languages/json'),
      import('highlight.js/lib/languages/powershell'),
      import('highlight.js/lib/languages/plaintext'),
      import('highlight.js/lib/languages/yaml'),
    ]);

    hljs.registerLanguage('bash', bash.default);
    hljs.registerLanguage('ini', ini.default);
    hljs.registerLanguage('json', json.default);
    hljs.registerLanguage('powershell', powershell.default);
    hljs.registerLanguage('plaintext', plaintext.default);
    hljs.registerLanguage('yaml', yaml.default);

    return hljs;
  }
}
