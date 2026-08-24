import Header from '@editorjs/header';
import List from '@editorjs/list';
import LinkTool from '@editorjs/link';
import AttachesTool from '@editorjs/attaches';

/**
 * Base64 Image Tool — Uploads image from disk and stores as Base64 data URL
 */
export class Base64ImageTool {
  static get toolbox() {
    return {
      title: 'Imagen (Base64)',
      icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>',
    };
  }

  static get isReadOnlySupported() {
    return true;
  }

  readOnly: boolean;
  data: { url: string; caption: string };

  constructor({ data, readOnly }: { data: any; readOnly: boolean }) {
    this.readOnly = readOnly;
    this.data = {
      url: data?.url || '',
      caption: data?.caption || '',
    };
  }

  render() {
    const container = document.createElement('div');
    container.className = 'cdx-base64-image-container my-3';

    if (this.data.url) {
      this._renderImage(container, this.data.url, this.data.caption);
    } else {
      this._renderUploader(container);
    }

    return container;
  }

  _renderUploader(container: HTMLElement) {
    container.innerHTML = '';
    const dropzone = document.createElement('div');
    dropzone.className = 'border-2 border-dashed border-border hover:border-brand-500 rounded-xl p-5 text-center cursor-pointer transition-colors bg-background-secondary/40 flex flex-col items-center justify-center gap-2';
    dropzone.innerHTML = `
      <div class="w-10 h-10 rounded-full bg-brand-500/10 text-brand-500 flex items-center justify-center pointer-events-none">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
      </div>
      <p class="text-sm font-medium text-foreground pointer-events-none">Seleccionar imagen para adjuntar</p>
      <p class="text-xs text-foreground-muted pointer-events-none">PNG, JPG, WebP o SVG (se incluirá en el correo)</p>
      <input type="file" accept="image/*" class="hidden" />
    `;

    const fileInput = dropzone.querySelector('input[type="file"]') as HTMLInputElement;
    dropzone.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      if (file.size > 2.5 * 1024 * 1024) {
        alert('La imagen no debe superar los 2.5MB.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (loadEvt) => {
        const base64 = loadEvt.target?.result as string;
        this.data.url = base64;
        this._renderImage(container, base64, '');
      };
      reader.readAsDataURL(file);
    });

    container.appendChild(dropzone);
  }

  _renderImage(container: HTMLElement, url: string, caption: string) {
    container.innerHTML = '';
    const imgBox = document.createElement('div');
    imgBox.className = 'relative rounded-xl overflow-hidden border border-border bg-background-secondary p-3 text-center';

    const img = document.createElement('img');
    img.src = url;
    img.className = 'w-full max-h-[340px] object-contain rounded-lg mx-auto';
    imgBox.appendChild(img);

    const captionInput = document.createElement('input');
    captionInput.type = 'text';
    captionInput.placeholder = 'Pie de foto o descripción (opcional)...';
    captionInput.value = caption || '';
    captionInput.className = 'w-full mt-2 text-xs text-foreground bg-transparent border-b border-border/50 focus:border-brand-500 focus:outline-none py-1.5 px-2 text-center placeholder:text-foreground-muted';
    captionInput.addEventListener('input', (e) => {
      this.data.caption = (e.target as HTMLInputElement).value;
    });
    imgBox.appendChild(captionInput);

    if (!this.readOnly) {
      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'absolute top-3 right-3 p-1.5 rounded-full bg-destructive text-destructive-foreground hover:opacity-90 transition-opacity shadow-sm cursor-pointer';
      deleteBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
      deleteBtn.title = 'Eliminar imagen';
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.data.url = '';
        this.data.caption = '';
        this._renderUploader(container);
      });
      imgBox.appendChild(deleteBtn);
    }

    container.appendChild(imgBox);
  }

  save() {
    return {
      url: this.data.url,
      caption: this.data.caption,
    };
  }
}

/**
 * Quote Block Tool
 */
export class QuoteTool {
  static get toolbox() {
    return {
      title: 'Cita / Requisito clave',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/></svg>',
    };
  }
  readOnly: boolean;
  data: { text: string; caption: string };

  constructor({ data, readOnly }: { data: any; readOnly: boolean }) {
    this.data = { text: data?.text || '', caption: data?.caption || '' };
    this.readOnly = readOnly;
  }

  render() {
    const container = document.createElement('div');
    container.className = 'cdx-quote-block border-l-4 border-brand-500 pl-4 py-2.5 my-3 bg-brand-500/5 rounded-r-lg space-y-1.5';

    const textEl = document.createElement('div');
    textEl.contentEditable = (!this.readOnly).toString();
    textEl.className = 'text-foreground italic focus:outline-none';
    textEl.innerHTML = this.data.text;
    textEl.setAttribute('data-placeholder', 'Cita, requerimiento o concepto clave...');

    const captionEl = document.createElement('div');
    captionEl.contentEditable = (!this.readOnly).toString();
    captionEl.className = 'text-xs text-foreground-muted focus:outline-none font-medium';
    captionEl.innerHTML = this.data.caption;
    captionEl.setAttribute('data-placeholder', 'Autor / Fuente (opcional)...');

    textEl.addEventListener('input', () => { this.data.text = textEl.innerHTML; });
    captionEl.addEventListener('input', () => { this.data.caption = captionEl.innerHTML; });

    container.appendChild(textEl);
    container.appendChild(captionEl);
    return container;
  }

  save() {
    return { text: this.data.text, caption: this.data.caption };
  }
}

/**
 * Checklist Block Tool
 */
export class ChecklistTool {
  static get toolbox() {
    return {
      title: 'Lista de verificación',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
    };
  }
  readOnly: boolean;
  data: { items: Array<{ text: string; checked: boolean }> };

  constructor({ data, readOnly }: { data: any; readOnly: boolean }) {
    this.data = { items: data?.items?.length ? data.items : [{ text: '', checked: false }] };
    this.readOnly = readOnly;
  }

  render() {
    const container = document.createElement('div');
    container.className = 'cdx-checklist space-y-2 my-3';

    const renderItem = (itemData: { text: string; checked: boolean }, index: number) => {
      const row = document.createElement('div');
      row.className = 'flex items-center gap-2.5';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = itemData.checked;
      checkbox.className = 'h-4 w-4 rounded border-border text-brand-500 focus:ring-brand-500/20 cursor-pointer';
      checkbox.disabled = this.readOnly;

      const text = document.createElement('div');
      text.contentEditable = (!this.readOnly).toString();
      text.className = 'flex-1 text-sm text-foreground focus:outline-none' + (itemData.checked ? ' line-through opacity-60' : '');
      text.innerHTML = itemData.text;
      text.setAttribute('data-placeholder', 'Elemento de la lista...');

      checkbox.addEventListener('change', () => {
        itemData.checked = checkbox.checked;
        text.className = 'flex-1 text-sm text-foreground focus:outline-none' + (checkbox.checked ? ' line-through opacity-60' : '');
      });

      text.addEventListener('input', () => { itemData.text = text.innerHTML; });
      text.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.data.items.splice(index + 1, 0, { text: '', checked: false });
          rebuild();
          setTimeout(() => {
            const nextRow = container.children[index + 1] as HTMLElement;
            nextRow?.querySelector<HTMLElement>('[contenteditable]')?.focus();
          }, 0);
        } else if (e.key === 'Backspace' && !text.innerText.trim() && this.data.items.length > 1) {
          e.preventDefault();
          this.data.items.splice(index, 1);
          rebuild();
          setTimeout(() => {
            const prevRow = container.children[Math.max(0, index - 1)] as HTMLElement;
            prevRow?.querySelector<HTMLElement>('[contenteditable]')?.focus();
          }, 0);
        }
      });

      row.appendChild(checkbox);
      row.appendChild(text);
      return row;
    };

    const rebuild = () => {
      container.innerHTML = '';
      this.data.items.forEach((item, i) => {
        container.appendChild(renderItem(item, i));
      });
    };

    rebuild();
    return container;
  }

  save() {
    return {
      items: this.data.items.filter((item) => item.text && item.text.trim() !== ''),
    };
  }
}

/**
 * Code Block Tool
 */
export class CodeTool {
  static get toolbox() {
    return {
      title: 'Bloque de código / SQL / API',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    };
  }
  readOnly: boolean;
  data: { code: string };

  constructor({ data, readOnly }: { data: any; readOnly: boolean }) {
    this.data = { code: data?.code || '' };
    this.readOnly = readOnly;
  }

  render() {
    const container = document.createElement('div');
    container.className = 'my-3 rounded-lg overflow-hidden border border-border bg-neutral-900 font-mono text-xs text-neutral-100 p-3';

    const textarea = document.createElement('textarea');
    textarea.className = 'w-full bg-transparent text-xs text-emerald-400 font-mono focus:outline-none resize-y min-h-[75px] leading-relaxed';
    textarea.placeholder = '// Pega aquí ejemplos de código, endpoints, schemas JSON o consultas...';
    textarea.value = this.data.code;
    textarea.readOnly = this.readOnly;
    textarea.addEventListener('input', (e) => {
      this.data.code = (e.target as HTMLTextAreaElement).value;
    });

    container.appendChild(textarea);
    return container;
  }

  save() {
    return { code: this.data.code };
  }
}

/**
 * Callout Tool
 */
export class CalloutTool {
  static get toolbox() {
    return {
      title: 'Nota destacada / Aviso',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    };
  }
  readOnly: boolean;
  data: { text: string };

  constructor({ data, readOnly }: { data: any; readOnly: boolean }) {
    this.data = { text: data?.text || '' };
    this.readOnly = readOnly;
  }

  render() {
    const el = document.createElement('div');
    el.className = 'my-3 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-foreground flex items-start gap-2.5';
    el.innerHTML = `
      <span class="text-amber-500 mt-0.5 shrink-0">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      </span>
      <div class="flex-1 focus:outline-none" contenteditable="${!this.readOnly}" data-placeholder="Nota importante o requerimiento indispensable...">${this.data.text}</div>
    `;
    const content = el.querySelector('div') as HTMLElement;
    content.addEventListener('input', () => {
      this.data.text = content.innerHTML;
    });
    return el;
  }

  save() {
    return { text: this.data.text };
  }
}

/**
 * Delimiter Tool
 */
export class DelimiterTool {
  static get toolbox() {
    return {
      title: 'Línea separadora',
      icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><line x1="5" y1="6" x2="19" y2="6"/><line x1="5" y1="18" x2="19" y2="18"/></svg>',
    };
  }
  constructor() {}
  render() {
    const el = document.createElement('div');
    el.className = 'py-3 flex items-center justify-center gap-2 text-foreground-muted/40';
    el.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-current"></span><span class="w-1.5 h-1.5 rounded-full bg-current"></span><span class="w-1.5 h-1.5 rounded-full bg-current"></span>';
    return el;
  }
  save() {
    return {};
  }
}

/**
 * Editor.js standard tools dictionary
 */
export function getEditorTools() {
  return {
    header: {
      class: Header,
      inlineToolbar: ['link'],
      config: {
        placeholder: 'Encabezado...',
        levels: [2, 3, 4],
        defaultLevel: 2,
      },
    },
    list: {
      class: List,
      inlineToolbar: true,
      config: {
        defaultStyle: 'unordered',
      },
    },
    checklist: {
      class: ChecklistTool,
      inlineToolbar: true,
    },
    image: {
      class: Base64ImageTool,
    },
    quote: {
      class: QuoteTool,
      inlineToolbar: true,
    },
    code: {
      class: CodeTool,
    },
    callout: {
      class: CalloutTool,
      inlineToolbar: true,
    },
    delimiter: DelimiterTool,
    link: LinkTool,
    attaches: AttachesTool,
  };
}

/**
 * Parses EditorJS output data into HTML email string (with base64 img tags) and calculates length
 */
export function parseEditorOutput(outputData: any): { htmlMessage: string; rawTextCount: number } {
  let htmlMessage = '';
  let rawTextCount = 0;

  if (outputData && Array.isArray(outputData.blocks)) {
    outputData.blocks.forEach((b: any) => {
      const d = b.data || {};
      if (b.type === 'paragraph') {
        htmlMessage += `<p style="margin:6px 0;line-height:1.6;">${d.text || ''}</p>`;
        rawTextCount += (d.text || '').length;
      } else if (b.type === 'header') {
        const lvl = d.level || 2;
        htmlMessage += `<h${lvl} style="margin:12px 0 6px 0;color:#111;">${d.text || ''}</h${lvl}>`;
        rawTextCount += (d.text || '').length;
      } else if (b.type === 'list') {
        const tag = d.style === 'ordered' ? 'ol' : 'ul';
        const items = (d.items || []).map((it: any) => `<li>${typeof it === 'string' ? it : (it.content || it.text || '')}</li>`).join('');
        htmlMessage += `<${tag} style="margin:8px 0;padding-left:20px;">${items}</${tag}>`;
        rawTextCount += items.length;
      } else if (b.type === 'checklist') {
        const items = (d.items || []).map((it: any) => `<li>[${it.checked ? '✔' : ' '}] ${it.text || ''}</li>`).join('');
        htmlMessage += `<ul style="list-style:none;padding-left:5px;margin:8px 0;">${items}</ul>`;
        rawTextCount += items.length;
      } else if (b.type === 'quote') {
        htmlMessage += `<blockquote style="border-left:4px solid #f97316;padding:8px 12px;background:#fef5ee;margin:10px 0;"><em>${d.text || ''}</em>${d.caption ? `<br/><small>— ${d.caption}</small>` : ''}</blockquote>`;
        rawTextCount += (d.text || '').length;
      } else if (b.type === 'code') {
        htmlMessage += `<pre style="background:#1e293b;color:#f8fafc;padding:10px;border-radius:6px;overflow:auto;font-family:monospace;font-size:12px;margin:10px 0;"><code>${d.code || ''}</code></pre>`;
        rawTextCount += (d.code || '').length;
      } else if (b.type === 'callout') {
        htmlMessage += `<div style="background:#fef3c7;border:1px solid #fde68a;padding:10px 14px;border-radius:6px;margin:10px 0;color:#92400e;"><strong>Nota:</strong> ${d.text || ''}</div>`;
        rawTextCount += (d.text || '').length;
      } else if (b.type === 'delimiter') {
        htmlMessage += `<hr style="border:none;border-top:1px dashed #cbd5e1;margin:16px 0;" />`;
      } else if (b.type === 'image' && d.url) {
        htmlMessage += `<div style="margin:14px 0;text-align:center;"><img src="${d.url}" alt="${d.caption || 'Imagen adjunta'}" style="max-width:100%;max-height:450px;border-radius:8px;border:1px solid #e2e8f0;display:inline-block;" />${d.caption ? `<p style="font-size:12px;color:#64748b;margin-top:4px;"><em>${d.caption}</em></p>` : ''}</div>`;
        rawTextCount += 50;
      } else if (b.type === 'attaches' && d.file) {
        htmlMessage += `<p style="margin:6px 0;">📎 Archivo: <a href="${d.file.url || d.url}">${d.title || d.file.name || 'Descargar archivo'}</a></p>`;
        rawTextCount += 20;
      }
    });
  }

  return { htmlMessage, rawTextCount };
}
