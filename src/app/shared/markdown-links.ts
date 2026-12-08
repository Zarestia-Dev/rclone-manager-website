import { Renderer } from 'marked';

export function createExternalLinkRenderer(): Renderer {
  const renderer = new Renderer();
  const renderLink = renderer.link;

  renderer.link = function (link) {
    const html = renderLink.call(this, link);
    return /^(?:https?:)?\/\//i.test(link.href)
      ? html.replace(/^<a\b/, '<a target="_blank" rel="noopener noreferrer"')
      : html;
  };

  return renderer;
}
