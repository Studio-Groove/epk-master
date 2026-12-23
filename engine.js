(function (root, factory) {
  const mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else root.EPK = mod;
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safe = u => /^https?:\/\//i.test(u || '') ? u : '';
const img = u => safe(u) || (/^data:image\//.test(u || '') ? u : '');
const cssUrl = u => "url('" + String(u).replace(/['"()\\\s<>]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')) + "')";
const lines = t => (t || '').split('\n').map(s => s.trim()).filter(Boolean);
const list = t => (t || '').split(/[\n,]/).map(s => s.trim()).filter(Boolean);
const kv = l => {
  if (l.includes('|')) { const i = l.indexOf('|'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }
  const m = l.match(/^(.*?)\s*(https?:\/\/\S+)\s*$/);
  return m ? [m[1].replace(/[\s:|\-–—]+$/, '').trim(), m[2]] : [l, ''];
};
const pair = l => { const i = l.indexOf('|'); return i < 0 ? [l, ''] : [l.slice(0, i).trim(), l.slice(i + 1).trim()]; };
const slugify = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const p2 = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
const isoDate = s => {
  s = (s || '').trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return m[1] + '-' + p2(m[2]) + '-' + p2(m[3]);
  m = s.match(/^(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2}|\d{4}))?$/);
  if (!m) return '';
  const y = m[3] ? (m[3].length === 2 ? '20' + m[3] : m[3]) : String(new Date().getFullYear());
  const r = y + '-' + p2(m[2]) + '-' + p2(m[1]);
  return !m[3] && r < today() ? (+y + 1) + '-' + p2(m[2]) + '-' + p2(m[1]) : r;
};
const hexAccent = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : '#FF6600';

const T = {
  en: {
    bio: 'Biography', music: 'Music', dates: 'Upcoming dates', hi: 'Highlights', rel: 'Released on', play: 'Played at', sup: 'Supported by', press: 'Press', photos: 'Photos', dl: 'Downloads', contact: 'Booking & Contact', book: 'Booking request', vip: 'Join my VIP list', name: 'Name', email: 'E-mail', wa: 'WhatsApp', date: 'Event date', city: 'City / Venue', msg: 'Message', send: 'Send', ok: 'Thank you! We will be in touch.', err: 'Something went wrong. Please try again.', listen: 'Listen ↗',
    newRel: 'NEW RELEASE', relCta: 'LISTEN ON STREAMING PLATFORMS', nextGig: 'NEXT DATE', moreDates: 'more', epkLabel: 'OFFICIAL PRESS KIT', epkTitle: 'Open Full EPK', epkSub: 'Bio, high-res photos, music & rider', bookingTitle: 'Booking & Professional Contact', bookingSub: 'Send a direct booking inquiry', playerLabel: 'FEATURED PLAYER'
  },
  pt: {
    bio: 'Biografia', music: 'Música', dates: 'Próximas datas', hi: 'Destaques', rel: 'Lançado em', play: 'Tocou em', sup: 'Apoiado por', press: 'Imprensa', photos: 'Fotos', dl: 'Downloads', contact: 'Booking e Contato', book: 'Pedido de booking', vip: 'Entre na minha lista VIP', name: 'Nome', email: 'E-mail', wa: 'WhatsApp', date: 'Data do evento', city: 'Cidade / Local', msg: 'Mensagem', send: 'Enviar', ok: 'Obrigado! Entraremos em contato.', err: 'Algo deu errado. Tente novamente.', listen: 'Ouvir ↗',
    newRel: 'NOVO LANÇAMENTO', relCta: 'ACESSAR PLATAFORMAS DE STREAMING', nextGig: 'PRÓXIMA DATA', moreDates: 'datas', epkLabel: 'PRESS KIT OFICIAL', epkTitle: 'Abrir EPK Completo', epkSub: 'Bio, fotos em alta, música e downloads', bookingTitle: 'Booking & Contato Profissional', bookingSub: 'Enviar pedido direto pelo formulário do EPK', playerLabel: 'PLAYER EM DESTAQUE'
  }
};

const KIT_CSS = `
.kit{--a:#7c5cff;--bg:#0b0b10;--fg:#ececf5;--mu:#9a9ab5;--cd:#14141c;background:var(--bg);color:var(--fg);font-family:Inter,system-ui,sans-serif;line-height:1.7}
.kit.light{--bg:#fafafc;--fg:#14141c;--mu:#666680;--cd:#fff}
.kit *{box-sizing:border-box}
.kit .hero{min-height:78vh;display:flex;flex-direction:column;justify-content:flex-end;padding:8vw 7vw 6vw;background:linear-gradient(180deg,#0000 20%,var(--bg) 98%),var(--img,linear-gradient(135deg,var(--a),#111)) center/cover}
.kit .chip{display:inline-block;align-self:flex-start;border:1px solid var(--a);color:var(--a);padding:4px 14px;border-radius:99px;font-size:12px;letter-spacing:2px;text-transform:uppercase;font-weight:600;margin-bottom:16px;background:#0006}
.kit h1{font:900 clamp(44px,9vw,120px)/.95 'Playfair Display',serif;margin:0 0 14px;letter-spacing:-1px}
.kit .tag{font-size:clamp(16px,2vw,22px);color:var(--mu);max-width:720px;margin:0}
.kit section{padding:52px 7vw;max-width:1200px;margin:auto}
.kit h2{font:700 13px Inter;letter-spacing:3px;text-transform:uppercase;color:var(--a);margin:0 0 24px;display:flex;align-items:center;gap:12px}
.kit h2:after{content:"";flex:1;height:1px;background:var(--mu);opacity:.3}
.kit .lang{margin-bottom:16px}.kit .lang button{background:none;border:1px solid var(--mu);color:var(--fg);border-radius:99px;padding:3px 12px;margin-right:6px;cursor:pointer;font:600 12px Inter}
.kit [data-l]{display:none}.kit[data-lang=en] [data-l=en],.kit[data-lang=pt] [data-l=pt]{display:block}
.kit .bio p{font-size:18px;max-width:780px;margin:0 0 16px}
.kit .gal{columns:3 220px;gap:12px}.kit .gal img{width:100%;margin-bottom:12px;border-radius:10px;display:block}
.kit .trk{margin-bottom:18px}.kit iframe{width:100%;border:0;border-radius:12px}.kit .trk b{display:block;margin-bottom:8px}
.kit .btn{display:inline-block;background:var(--a);color:#fff;text-decoration:none;padding:11px 20px;border-radius:99px;font-weight:600;font-size:14px;margin:0 8px 8px 0;border:0;cursor:pointer;font-family:inherit}
.kit .btn.o{background:none;border:1px solid var(--a);color:var(--a)}
.kit .ev{display:grid;grid-template-columns:110px 1fr auto;gap:14px;padding:14px 0;border-bottom:1px solid #8883}
.kit .ev b{color:var(--a)}.kit .ev span{color:var(--mu)}
.kit .hl h4{margin:18px 0 8px;font:600 12px Inter;letter-spacing:2px;text-transform:uppercase;color:var(--mu)}
.kit .hl span{display:inline-block;background:var(--cd);border-radius:99px;padding:5px 14px;margin:0 6px 6px 0;font-size:14px;border:1px solid #8883}
.kit blockquote{margin:0 0 20px;font:italic 700 clamp(20px,3vw,32px)/1.35 'Playfair Display',serif}
.kit blockquote cite{display:block;font:600 13px Inter;color:var(--mu);margin-top:8px;font-style:normal}
.kit footer{text-align:center;padding:64px 7vw;background:var(--cd)}
.kit footer h3{font:900 clamp(28px,5vw,52px) 'Playfair Display',serif;margin:0 0 20px}
.kit .forms{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px;max-width:900px;margin:36px auto 0;text-align:left}
.kit form{background:var(--bg);padding:20px;border-radius:14px;border:1px solid #8883}
.kit form h4{margin:0 0 12px;font:700 15px Inter}
.kit input,.kit textarea{width:100%;margin-bottom:8px;padding:10px;border-radius:8px;border:1px solid #8885;background:var(--cd);color:var(--fg);font:inherit;font-size:14px}
.kit .trks{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px}
.kit .trk{margin:0;background:var(--cd);border:1px solid #8883;border-radius:16px;padding:16px}
.kit .trk b{font:700 14px Inter;letter-spacing:.3px;margin-bottom:10px}
.kit .yt{position:relative;padding-top:56.25%}.kit .yt iframe{position:absolute;inset:0;height:100%}
.kit .lnk{display:flex;align-items:center;justify-content:space-between;gap:12px;text-decoration:none;color:var(--fg);border:1px solid var(--a);border-radius:12px;padding:16px 18px;font-weight:700}.kit .lnk small{color:var(--a);font-weight:600;font-size:13px}
.kit .lnk:hover{background:var(--a);color:#fff}.kit .lnk:hover small{color:#fff}
.kit footer .btn{margin:0 6px 10px}
@media print{.kit .hero{min-height:auto}.kit section{break-inside:avoid}.kit .forms,.kit .lang{display:none}}`;

const BIO_CSS = `
.bio-page{--a:#FF6600;--ok:#00FF66;--bg:#07080B;--cd:rgba(14,16,23,.92);--fg:#f4f4f5;--mu:#9ca3af;--bd:rgba(255,255,255,.09);--rad:18px;min-height:100vh;background:var(--bg);color:var(--fg);font-family:'Plus Jakarta Sans',Inter,system-ui,sans-serif;padding:28px 16px 40px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;position:relative;overflow-x:hidden}
.bio-page *{box-sizing:border-box}
.bio-page.light{--bg:#f4f5f8;--cd:rgba(255,255,255,.94);--fg:#11131a;--mu:#5b6273;--bd:rgba(17,19,26,.11);--ok:#059669}
.bio-page .b-wrap{width:100%;max-width:440px;margin:0 auto;position:relative;z-index:2;display:flex;flex-direction:column;gap:14px}
.bio-page .b-head{text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px;padding:10px 0 8px}
.bio-page .b-av-wrap{position:relative;display:inline-block}
.bio-page .b-av-ring{width:104px;height:104px;border-radius:20px;padding:2px;background:linear-gradient(135deg,var(--a),#f59e0b,var(--ok));box-shadow:0 12px 34px -8px color-mix(in srgb,var(--a) 45%,transparent)}
.bio-page .b-av{width:100%;height:100%;border-radius:18px;overflow:hidden;background:#0e1017;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:32px;color:var(--a)}
.bio-page .b-av img{width:100%;height:100%;object-fit:cover;display:block}
.bio-page .b-badge{position:absolute;bottom:-4px;right:-6px;background:var(--ok);color:#06110a;font:800 9px 'JetBrains Mono',monospace;letter-spacing:.8px;padding:3px 8px;border-radius:99px;border:2px solid var(--bg);text-transform:uppercase}
.bio-page .b-name{margin:6px 0 0;font:900 28px/1.1 'Plus Jakarta Sans',Inter,sans-serif;letter-spacing:-.5px;display:flex;align-items:center;justify-content:center;gap:8px}
.bio-page .b-name i{color:var(--ok);font-size:15px}
.bio-page .b-sub{margin:0;font:700 11px/1.4 'JetBrains Mono',monospace;color:var(--a);letter-spacing:1.6px;text-transform:uppercase}
.bio-page .b-tag{margin:0;font-size:13px;color:var(--mu);max-width:340px;line-height:1.45}
.bio-page .b-dsp{display:inline-flex;align-items:center;gap:5px;background:var(--cd);border:1px solid var(--bd);border-radius:99px;padding:6px 14px;height:32px;margin-top:4px}
.bio-page .b-dsp i.w{display:inline-block;width:3.5px;border-radius:99px;background:var(--ok);animation:bwave 1.1s infinite ease-in-out}
.bio-page .b-dsp i.w:nth-child(2){animation-delay:.2s}
.bio-page .b-dsp i.w:nth-child(3){animation-delay:.4s;background:var(--a)}
.bio-page .b-dsp i.w:nth-child(4){animation-delay:.1s;background:#ef4444}
.bio-page .b-dsp span{font:600 10px 'JetBrains Mono',monospace;color:var(--mu);letter-spacing:1.4px;text-transform:uppercase;margin-left:6px}
@keyframes bwave{0%,100%{height:4px}50%{height:16px}}
@keyframes bpulse{0%,100%{opacity:1}50%{opacity:.35}}

.bio-page .b-rel{display:block;text-decoration:none;color:inherit;background:linear-gradient(145deg,var(--cd) 0%,color-mix(in srgb,var(--a) 11%,var(--bg)) 100%);border:1px solid color-mix(in srgb,var(--a) 45%,transparent);border-radius:var(--rad);padding:15px;box-shadow:0 12px 32px -12px color-mix(in srgb,var(--a) 35%,transparent);transition:.22s cubic-bezier(.16,1,.3,1)}
.bio-page .b-rel:hover{transform:translateY(-2px);border-color:var(--a)}
.bio-page .b-rel-top{display:flex;align-items:center;gap:14px}
.bio-page .b-rel-cov{width:66px;height:66px;border-radius:12px;overflow:hidden;border:1px solid var(--bd);flex-shrink:0;position:relative;background:#111}
.bio-page .b-rel-cov img{width:100%;height:100%;object-fit:cover;display:block}
.bio-page .b-rel-info{flex:1;min-width:0}
.bio-page .b-live{display:flex;align-items:center;gap:6px;font:800 10px 'JetBrains Mono',monospace;color:var(--ok);letter-spacing:1px;text-transform:uppercase;margin-bottom:3px}
.bio-page .b-live b{width:7px;height:7px;border-radius:50%;background:var(--ok);display:inline-block;animation:bpulse 1.5s infinite}
.bio-page .b-rel-info h2{margin:0;font:800 15px/1.25 inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bio-page .b-rel-info p{margin:3px 0 0;font:500 11px/1.3 'JetBrains Mono',monospace;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bio-page .b-rel-cta{margin-top:13px;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--a) 14%,transparent);border:1px solid color-mix(in srgb,var(--a) 38%,transparent);display:flex;align-items:center;justify-content:center;gap:8px;font:700 11px 'JetBrains Mono',monospace;letter-spacing:.7px;color:var(--fg);transition:.2s}
.bio-page .b-rel:hover .b-rel-cta{background:var(--a);color:#fff;border-color:var(--a)}

.bio-page .b-gig{display:flex;align-items:center;gap:12px;text-decoration:none;color:inherit;background:var(--cd);border:1px solid color-mix(in srgb,var(--ok) 32%,var(--bd));border-radius:var(--rad);padding:12px 14px;transition:.2s}
.bio-page .b-gig:hover{transform:translateY(-2px);border-color:var(--ok)}
.bio-page .b-gig-date{min-width:52px;text-align:center;background:color-mix(in srgb,var(--a) 14%,transparent);border:1px solid color-mix(in srgb,var(--a) 35%,transparent);border-radius:11px;padding:6px 4px;line-height:1.1}
.bio-page .b-gig-date b{display:block;font:800 17px 'JetBrains Mono',monospace;color:var(--fg)}
.bio-page .b-gig-date span{font:700 9px 'JetBrains Mono',monospace;color:var(--a);text-transform:uppercase;letter-spacing:1px}
.bio-page .b-gig-mid{flex:1;min-width:0}
.bio-page .b-gig-mid small{display:block;font:800 9px 'JetBrains Mono',monospace;color:var(--ok);letter-spacing:1.2px;text-transform:uppercase;margin-bottom:2px}
.bio-page .b-gig-mid strong{display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bio-page .b-gig-mid span{display:block;font-size:11.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bio-page .b-gig-more{font:700 10px 'JetBrains Mono',monospace;color:var(--mu);background:var(--bd);padding:4px 8px;border-radius:99px;flex-shrink:0}

.bio-page .b-player{background:var(--cd);border:1px solid var(--bd);border-radius:var(--rad);padding:12px;overflow:hidden}
.bio-page .b-player-lbl{font:700 10px 'JetBrains Mono',monospace;color:var(--mu);letter-spacing:1.3px;text-transform:uppercase;margin:0 0 8px 2px;display:flex;align-items:center;gap:6px}
.bio-page .b-player-lbl i{color:var(--a)}
.bio-page .b-player iframe{width:100%;border:0;border-radius:12px;display:block}

.bio-page .b-card{display:flex;align-items:center;justify-content:space-between;gap:12px;text-decoration:none;color:inherit;background:var(--cd);border:1px solid var(--bd);border-radius:var(--rad);padding:13px 15px;transition:.22s cubic-bezier(.16,1,.3,1)}
.bio-page .b-card:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--a) 60%,transparent);box-shadow:0 10px 26px -12px color-mix(in srgb,var(--a) 35%,transparent)}
.bio-page .b-card.hl{border-left:3px solid var(--a);background:linear-gradient(90deg,color-mix(in srgb,var(--a) 11%,var(--cd)) 0%,var(--cd) 70%)}
.bio-page .b-card-l{display:flex;align-items:center;gap:13px;min-width:0;flex:1}
.bio-page .b-ico{width:40px;height:40px;border-radius:11px;background:color-mix(in srgb,var(--ic,var(--a)) 11%,var(--bg));border:1px solid color-mix(in srgb,var(--ic,var(--a)) 26%,var(--bd));display:flex;align-items:center;justify-content:center;color:var(--ic,var(--a));font-size:18px;flex-shrink:0}
.bio-page .b-txt{min-width:0;flex:1}
.bio-page .b-txt small{display:block;font:600 10px 'JetBrains Mono',monospace;color:var(--mu);text-transform:uppercase;letter-spacing:.9px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bio-page .b-card.hl .b-txt small{color:var(--a);font-weight:700}
.bio-page .b-txt strong{display:block;font:700 14px/1.3 inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:1px}
.bio-page .b-arr{color:var(--mu);font-size:11px;transition:.2s;flex-shrink:0}
.bio-page .b-card:hover .b-arr{color:var(--a);transform:translate(2px,-2px)}

.bio-page .b-epk{border-color:color-mix(in srgb,var(--a) 42%,var(--bd))}
.bio-page .b-book{border-style:dashed;justify-content:center;gap:9px;font:700 12px 'JetBrains Mono',monospace;padding:14px}
.bio-page .b-book i{color:var(--a)}

.bio-page .b-foot{width:100%;max-width:440px;text-align:center;padding-top:18px;margin-top:10px;border-top:1px solid var(--bd);position:relative;z-index:2}
.bio-page .b-foot p{margin:0;font:600 10px 'JetBrains Mono',monospace;color:var(--mu);letter-spacing:1.8px;text-transform:uppercase}
.bio-page .b-socs{display:flex;justify-content:center;gap:14px;margin-top:12px;flex-wrap:wrap}
.bio-page .b-socs a{color:var(--mu);font-size:17px;width:36px;height:36px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;background:var(--cd);border:1px solid var(--bd);text-decoration:none;transition:.2s}
.bio-page .b-socs a:hover{color:var(--a);border-color:var(--a);transform:translateY(-2px)}

/* ESTILO 1: DAW / CLUB */
.bio-page.s-daw{background-image:radial-gradient(circle at 50% -10%,color-mix(in srgb,var(--a) 18%,transparent),transparent 52%),linear-gradient(to right,rgba(128,128,128,.06) 1px,transparent 1px),linear-gradient(to bottom,rgba(128,128,128,.06) 1px,transparent 1px);background-size:100% 100%,32px 32px,32px 32px}

/* ESTILO 2: EDITORIAL LUXURY */
.bio-page.s-editorial{--rad:12px;background-image:radial-gradient(circle at 50% 0%,color-mix(in srgb,var(--a) 12%,transparent),transparent 55%)}
.bio-page.s-editorial .b-hero-ed{width:100%;height:240px;border-radius:16px;overflow:hidden;position:relative;border:1px solid var(--bd);background:var(--img,linear-gradient(135deg,var(--a),#111)) center/cover;display:flex;flex-direction:column;justify-content:flex-end;padding:22px 20px;text-align:left}
.bio-page.s-editorial .b-hero-ed:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.05) 15%,rgba(7,8,11,.94) 98%)}
.bio-page.s-editorial .b-hero-ed>*{position:relative;z-index:2}
.bio-page.s-editorial .b-hero-ed .b-name{font:900 36px/1 'Playfair Display',serif;justify-content:flex-start;color:#fff;margin:4px 0 0}
.bio-page.s-editorial .b-hero-ed .b-sub{color:var(--a);letter-spacing:2.2px}
.bio-page.s-editorial .b-hero-ed .b-tag{color:#d4d4e0;margin-top:6px}
.bio-page.s-editorial .b-card,.bio-page.s-editorial .b-rel,.bio-page.s-editorial .b-gig,.bio-page.s-editorial .b-player{backdrop-filter:blur(10px)}

/* ESTILO 3: LIQUID CHROME / LABEL */
.bio-page.s-chrome{--rad:10px;--bg:#050608;--cd:linear-gradient(155deg,rgba(24,27,36,.92) 0%,rgba(10,12,17,.96) 100%);--bd:rgba(255,255,255,.14);background-image:radial-gradient(circle at 15% 10%,rgba(255,255,255,.07),transparent 40%),radial-gradient(circle at 85% 90%,color-mix(in srgb,var(--a) 16%,transparent),transparent 45%)}
.bio-page.s-chrome.light{--bg:#eceef3;--cd:linear-gradient(155deg,rgba(255,255,255,.96) 0%,rgba(235,238,245,.94) 100%);--bd:rgba(15,20,30,.15)}
.bio-page.s-chrome .b-av-ring{border-radius:12px;background:linear-gradient(135deg,#fff,var(--a),#6b7280)}
.bio-page.s-chrome .b-av{border-radius:10px}
.bio-page.s-chrome .b-name{letter-spacing:2px;text-transform:uppercase;font-size:25px}
.bio-page.s-chrome .b-card,.bio-page.s-chrome .b-rel,.bio-page.s-chrome .b-gig,.bio-page.s-chrome .b-player{background:var(--cd);box-shadow:inset 0 1px 0 rgba(255,255,255,.09)}
.bio-page.s-chrome .b-ico{border-radius:8px}

/* ESTILO 4: MINIMAL CLEAN */
.bio-page.s-minimal{--rad:22px}
.bio-page.s-minimal .b-av-ring{border-radius:50%;padding:2.5px;background:var(--a);box-shadow:none}
.bio-page.s-minimal .b-av{border-radius:50%}
.bio-page.s-minimal .b-badge{right:2px;bottom:0}
.bio-page.s-minimal .b-dsp{display:none}
.bio-page.s-minimal .b-card{padding:14px 18px}
.bio-page.s-minimal .b-ico{border-radius:50%}
`;

function platform(u) {
  let h = ''; try { h = new URL(u).hostname.replace(/^www\./, ''); } catch (e) {}
  const m = [['soundcloud', 'SoundCloud'], ['beatport', 'Beatport'], ['music.apple', 'Apple Music'], ['deezer', 'Deezer'], ['bandcamp', 'Bandcamp'], ['tidal', 'Tidal'], ['youtu', 'YouTube'], ['spotify', 'Spotify'], ['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['traxsource', 'Traxsource']].find(x => h.includes(x[0]));
  return m ? m[1] : h;
}

function detectBrand(url, title, accent) {
  const s = ((url || '') + ' ' + (title || '')).toLowerCase();
  if (s.includes('soundcloud')) return { icon: 'fa-brands fa-soundcloud', color: '#FF5500' };
  if (s.includes('spotify')) return { icon: 'fa-brands fa-spotify', color: '#1DB954' };
  if (s.includes('beatport')) return { icon: 'fa-solid fa-compact-disc', color: '#95C11F' };
  if (s.includes('youtube') || s.includes('youtu.be')) {
    if (s.includes('studio') || s.includes('tutoria') || s.includes('produ')) return { icon: 'fa-solid fa-sliders', color: accent };
    return { icon: 'fa-brands fa-youtube', color: '#EF4444' };
  }
  if (s.includes('instagram')) return { icon: 'fa-brands fa-instagram', color: '#E1306C' };
  if (s.includes('tiktok')) return { icon: 'fa-brands fa-tiktok', color: '#00F2EA' };
  if (s.includes('music.apple') || s.includes('apple.com')) return { icon: 'fa-brands fa-apple', color: '#FA243C' };
  if (s.includes('loja') || s.includes('store') || s.includes('shop') || s.includes('hotmart') || s.includes('gumroad') || s.includes('vitrine') || s.includes('studio-groove.vercel')) return { icon: 'fa-solid fa-store', color: '#00FF66' };
  if (s.includes('cartel') || s.includes('label') || s.includes('records') || s.includes('gravadora')) return { icon: 'fa-solid fa-record-vinyl', color: '#a1a1aa' };
  if (s.includes('push.fm') || s.includes('hypeddit') || s.includes('toneden') || s.includes('linktr')) return { icon: 'fa-solid fa-headphones', color: accent };
  return { icon: 'fa-solid fa-arrow-up-right-from-square', color: accent };
}

function embed(u, t, opts = {}) {
  u = safe(u); if (!u) return '';
  const dark = opts.theme !== 'light';
  const accent = (opts.accent || '#ff5500').replace('#', '');
  let m = u.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|artist)\/([a-zA-Z0-9]+)/);
  if (m) {
    const h = opts.compact ? (m[1] === 'track' ? 152 : 352) : (m[1] === 'track' ? 152 : 352);
    return `<iframe loading="lazy" src="https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator${dark ? '&amp;theme=0' : ''}" height="${h}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`;
  }
  m = u.match(/(?:youtu\.be\/|v=)([\w-]{11})/);
  if (m) return `<div class="yt"><iframe loading="lazy" src="https://www.youtube.com/embed/${m[1]}" allowfullscreen></iframe></div>`;
  if (/^https?:\/\/(www\.|m\.)?soundcloud\.com\/[\w-]+/i.test(u)) {
    return `<iframe loading="lazy" scrolling="no" src="https://w.soundcloud.com/player/?url=${encodeURIComponent(u)}&amp;color=%23${esc(accent)}&amp;auto_play=false&amp;hide_related=true&amp;show_comments=false&amp;show_user=true&amp;show_reposts=false&amp;show_teaser=false&amp;visual=false" height="166"></iframe>`;
  }
  return `<a class="lnk" href="${esc(u)}" target="_blank" rel="noopener"><span>${esc(platform(u))}</span><small>${t.listen}</small></a>`;
}

function upcomingEvents(agenda) {
  const td = today();
  return lines(agenda)
    .map(l => l.split(/\s*[|–—]\s*|\s+-\s+/).map(s => s.trim()))
    .map(a => [isoDate(a[0]), a[1], a[2]])
    .filter(a => a[0] && a[0] >= td)
    .sort((a, b) => a[0] < b[0] ? -1 : 1);
}

function parseBioLinks(raw) {
  return lines(raw).map(l => {
    let hl = false;
    if (l.startsWith('*')) { hl = true; l = l.slice(1).trim(); }
    let title = '', sub = '', url = '';
    if (l.includes('|')) {
      const parts = l.split('|').map(s => s.trim());
      if (parts.length >= 3) { title = parts[0]; sub = parts[1]; url = parts.slice(2).join('|').trim(); }
      else {
        if (/^https?:\/\//i.test(parts[1])) { title = parts[0]; url = parts[1]; }
        else { title = parts[0]; sub = parts[1]; }
      }
    } else {
      const [a, b] = kv(l);
      title = a; url = b;
    }
    url = safe(url);
    if (!url) return null;
    if (!title) title = platform(url) || url;
    return { title, sub, url, hl };
  }).filter(Boolean);
}

function renderKit(k) {
  const L = k.lang === 'pt' ? 'pt' : 'en', t = T[L], cover = img(k.cover);
  const accent = hexAccent(k.accent);
  const tr = lines(k.tracks).map(kv), qu = lines(k.quotes).map(pair), fi = lines(k.files).map(kv), so = lines(k.socials).map(kv);
  const ev = upcomingEvents(k.agenda);
  const imgs = (k.photos || []).filter(img);
  const sec = (h, b, id) => b ? `<section${id ? ` id="${id}"` : ''}><h2>${h}</h2>${b}</section>` : '';
  const hl = [['rel', 'rel'], ['play', 'play'], ['sup', 'sup']].map(([f, key]) => { const a = list(k[f]); return a.length ? `<h4>${t[key]}</h4>${a.map(x => `<span>${esc(x)}</span>`).join('')}` : ''; }).join('');
  const bl = k['bio_' + L] ? L : (k.bio_en ? 'en' : 'pt'), both = k.bio_en && k.bio_pt;
  const bio = ['en', 'pt'].map(l => k['bio_' + l] ? `<div class="bio" data-l="${l}">${k['bio_' + l].split(/\n\s*\n/).map(p => `<p>${esc(p.trim())}</p>`).join('')}</div>` : '').join('');
  const wa0 = (k.phone || '').replace(/\D/g, ''), wa = /^\d{10,11}$/.test(wa0) ? '55' + wa0 : wa0;
  const field = (n, ph, type = 'text', req = '') => `<input name="${n}" type="${type}" placeholder="${ph}" ${req}>`;
  const hp = '<input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px">';
  return `<div class="kit ${k.theme === 'light' ? 'light' : ''}" data-lang="${bl}" style="--a:${accent}">
<div class="hero" ${cover ? `style="--img:${cssUrl(cover)}"` : ''}>
${k.genre ? `<span class="chip">${esc(k.genre)}${k.city ? ' · ' + esc(k.city) : ''}</span>` : ''}
<h1>${esc(k.name) || 'Artist Name'}</h1>${k.tagline ? `<p class="tag">${esc(k.tagline)}</p>` : ''}</div>
${sec(t.bio, bio ? `${both ? `<div class="lang"><button onclick="this.closest('.kit').dataset.lang='en'">EN</button><button onclick="this.closest('.kit').dataset.lang='pt'">PT</button></div>` : ''}${bio}` : '')}
${sec(t.hi, hl ? `<div class="hl">${hl}</div>` : '')}
${sec(t.dates, ev.length ? ev.map(a => `<div class="ev"><b>${esc(a[0].split('-').reverse().join('/'))}</b><div>${esc(a[1] || '')}</div><span>${esc(a[2] || '')}</span></div>`).join('') : '', 'dates')}
${sec(t.music, tr.length ? '<div class="trks">' + tr.map(([n, u]) => `<div class="trk">${n ? `<b>${esc(n)}</b>` : ''}${embed(u, t, { theme: k.theme, accent })}</div>`).join('') + '</div>' : '')}
${sec(t.press, qu.length ? qu.map(([q, s]) => `<blockquote>“${esc(q)}”${s ? `<cite>— ${esc(s)}</cite>` : ''}</blockquote>`).join('') : '')}
${sec(t.photos, imgs.length ? `<div class="gal">${imgs.map(p => `<a href="${esc(p)}" target="_blank" rel="noopener"><img loading="lazy" src="${esc(p)}" alt="${esc(k.name)}"></a>`).join('')}</div>` : '')}
${sec(t.dl, fi.length ? fi.map(([n, u]) => safe(u) ? `<a class="btn o" href="${esc(u)}" target="_blank" rel="noopener">⬇ ${esc(n)}</a>` : '').join('') : '')}
<footer id="contact"><h3>${t.contact}</h3>
${k.email ? `<a class="btn" href="mailto:${esc(k.email)}">${esc(k.email)}</a>` : ''}
${wa ? `<a class="btn o" href="https://wa.me/${wa}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
<div>${so.map(([n, u]) => safe(u) ? `<a class="btn o" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>` : '').join('')}</div>
<div class="forms">
<form data-kind="booking" onsubmit="return false"><h4>${t.book}</h4>${hp}${field('name', t.name, 'text', 'required')}${field('email', t.email, 'email', 'required')}${field('whatsapp', t.wa)}${field('event_date', t.date, 'date')}${field('city', t.city)}<textarea name="message" rows="3" placeholder="${t.msg}"></textarea><button class="btn">${t.send}</button></form>
<form data-kind="vip" onsubmit="return false"><h4>${t.vip}</h4>${hp}${field('name', t.name, 'text', 'required')}${field('email', t.email, 'email', 'required')}${field('whatsapp', t.wa)}<button class="btn">${t.send}</button></form>
</div></footer></div>`;
}

function renderBio(k, opts = {}) {
  const L = k.lang === 'pt' ? 'pt' : 'en', t = T[L];
  const style = ['daw', 'editorial', 'chrome', 'minimal'].includes(k.bio_style) ? k.bio_style : 'daw';
  const accent = hexAccent(k.accent);
  const avatar = img(k.bio_avatar) || img(k.cover);
  const relCover = img(k.bio_rel_cover) || avatar;
  const name = k.name || 'Artist Name';
  const sub = k.bio_subtitle || [k.genre, k.city].filter(Boolean).join(' • ');
  const badge = k.bio_badge === '' ? '' : (k.bio_badge || 'ARTIST');
  const barText = k.bio_bar_text || (name + ' Artist Hub');
  const epkUrl = opts.epkUrl || (k.slug ? '/' + slugify(k.slug) : '#');
  const pvNav = target => opts.isPreview ? `data-pvnav="${target}"` : '';

  const initials = name.split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || 'DJ';
  const headerHtml = style === 'editorial'
    ? `<div class="b-hero-ed" ${avatar ? `style="--img:${cssUrl(avatar)}"` : ''}>
        ${sub ? `<p class="b-sub">${esc(sub)}</p>` : ''}
        <h1 class="b-name">${esc(name)} <i class="fa-solid fa-circle-check"></i></h1>
        ${k.tagline ? `<p class="b-tag">${esc(k.tagline)}</p>` : ''}
       </div>`
    : `<div class="b-head">
        <div class="b-av-wrap">
          <div class="b-av-ring"><div class="b-av">${avatar ? `<img src="${esc(avatar)}" alt="${esc(name)}">` : esc(initials)}</div></div>
          ${badge ? `<span class="b-badge">${esc(badge)}</span>` : ''}
        </div>
        <h1 class="b-name">${esc(name)} <i class="fa-solid fa-circle-check"></i></h1>
        ${sub ? `<p class="b-sub">${esc(sub)}</p>` : ''}
        ${k.tagline ? `<p class="b-tag">${esc(k.tagline)}</p>` : ''}
        <div class="b-dsp"><i class="w"></i><i class="w"></i><i class="w"></i><i class="w"></i><span>${esc(barText)}</span></div>
       </div>`;

  const relUrl = safe(k.bio_rel_url);
  const releaseHtml = relUrl ? `
    <a class="b-rel" href="${esc(relUrl)}" target="_blank" rel="noopener">
      <div class="b-rel-top">
        ${relCover ? `<div class="b-rel-cov"><img src="${esc(relCover)}" alt="${esc(k.bio_rel_title || name)}"></div>` : ''}
        <div class="b-rel-info">
          <div class="b-live"><b></b><span>${t.newRel}</span></div>
          <h2>${esc(k.bio_rel_title || (L === 'pt' ? 'Ouça o Novo Lançamento' : 'Listen to the New Track'))}</h2>
          <p>${esc(k.bio_rel_sub || (L === 'pt' ? 'Smart Link Oficial • Todas as Plataformas' : 'Official Smart Link • All Platforms'))}</p>
        </div>
        <i class="fa-solid fa-arrow-up-right-from-square b-arr"></i>
      </div>
      <div class="b-rel-cta"><i class="fa-solid fa-headphones"></i><span>${esc(k.bio_rel_cta || t.relCta)}</span></div>
    </a>` : '';

  const evs = k.bio_show_next_date === false ? [] : upcomingEvents(k.agenda);
  let gigHtml = '';
  if (evs.length) {
    const [d, title, city] = evs[0];
    const parts = d.split('-');
    const months = L === 'pt'
      ? ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ']
      : ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const mon = months[Math.max(0, (+parts[1] || 1) - 1)] || '';
    gigHtml = `
      <a class="b-gig" href="${esc(epkUrl)}#dates" ${pvNav('dates')}>
        <div class="b-gig-date"><b>${esc(parts[2])}</b><span>${mon}</span></div>
        <div class="b-gig-mid">
          <small>${t.nextGig}</small>
          <strong>${esc(title || (L === 'pt' ? 'Apresentação ao vivo' : 'Live Set'))}</strong>
          ${city ? `<span>${esc(city)}</span>` : ''}
        </div>
        ${evs.length > 1 ? `<span class="b-gig-more">+${evs.length - 1} ${t.moreDates}</span>` : `<i class="fa-solid fa-chevron-right b-arr"></i>`}
      </a>`;
  }

  const playerUrl = safe(k.bio_player);
  const playerEmbed = playerUrl ? embed(playerUrl, t, { theme: k.theme, accent, compact: true }) : '';
  const playerHtml = playerEmbed && playerEmbed.includes('<iframe')
    ? `<div class="b-player"><div class="b-player-lbl"><i class="fa-solid fa-waveform-lines fa-music"></i><span>${t.playerLabel}</span></div>${playerEmbed}</div>`
    : '';

  const bioLinks = parseBioLinks(k.bio_links);
  const linksHtml = bioLinks.map(item => {
    const br = detectBrand(item.url, item.title + ' ' + item.sub, accent);
    return `
      <a class="b-card${item.hl ? ' hl' : ''}" href="${esc(item.url)}" target="_blank" rel="noopener">
        <div class="b-card-l">
          <div class="b-ico" style="--ic:${br.color}"><i class="${br.icon}"></i></div>
          <div class="b-txt">
            ${item.sub ? `<small>${esc(item.sub)}</small>` : ''}
            <strong>${esc(item.title)}</strong>
          </div>
        </div>
        <i class="fa-solid fa-arrow-up-right-from-square b-arr"></i>
      </a>`;
  }).join('');

  const epkCardHtml = k.bio_show_epk === false ? '' : `
    <a class="b-card b-epk" href="${esc(epkUrl)}" ${pvNav('epk')}>
      <div class="b-card-l">
        <div class="b-ico" style="--ic:${accent}"><i class="fa-solid fa-file-lines"></i></div>
        <div class="b-txt">
          <small>${t.epkLabel}</small>
          <strong>${t.epkTitle} — ${esc(name)}</strong>
        </div>
      </div>
      <i class="fa-solid fa-arrow-right b-arr"></i>
    </a>`;

  const bookingHtml = k.bio_show_booking === false ? '' : `
    <a class="b-card b-book" href="${esc(epkUrl)}#contact" ${pvNav('contact')}>
      <i class="fa-solid fa-calendar-check"></i>
      <span>${t.bookingTitle}</span>
    </a>`;

  const socs = k.bio_show_socials === false ? [] : lines(k.socials).map(kv).filter(([, u]) => safe(u));
  const socHtml = socs.length ? `<div class="b-socs">${socs.map(([n, u]) => {
    const br = detectBrand(u, n, accent);
    return `<a href="${esc(u)}" target="_blank" rel="noopener" aria-label="${esc(n || platform(u))}" title="${esc(n || platform(u))}"><i class="${br.icon}"></i></a>`;
  }).join('')}</div>` : '';

  return `<div class="bio-page s-${style} ${k.theme === 'light' ? 'light' : ''}" style="--a:${accent}">
    <div class="b-wrap">
      ${headerHtml}
      ${releaseHtml}
      ${gigHtml}
      ${playerHtml}
      ${linksHtml}
      ${epkCardHtml}
      ${bookingHtml}
    </div>
    <footer class="b-foot">
      <p>&copy; ${new Date().getFullYear()} ${esc(name)}</p>
      ${socHtml}
    </footer>
  </div>`;
}

function renderPage(k, o = {}) {
  const t = T[k.lang === 'pt' ? 'pt' : 'en'], title = esc(k.name || 'Artist') + ' — Press Kit';
  const d = esc((k.tagline || k.bio_en || k.bio_pt || '').replace(/\s+/g, ' ').slice(0, 160)), cv = safe(k.cover);
  const cfg = JSON.stringify({ s: o.slug || k.slug || '', u: o.supabaseUrl || '', k: o.supabaseKey || '', ok: t.ok, err: t.err }).replace(/</g, '\\u003c');
  return `<!DOCTYPE html><html lang="${k.lang === 'pt' ? 'pt-BR' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${d}"><meta property="og:title" content="${title}"><meta property="og:description" content="${d}"><meta property="og:type" content="website">${o.url ? `<meta property="og:url" content="${esc(o.url)}">` : ''}${cv ? `<meta property="og:image" content="${esc(cv)}">` : ''}<meta name="twitter:card" content="summary_large_image"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Playfair+Display:wght@700;900&display=swap" rel="stylesheet"><style>${KIT_CSS}body{margin:0}</style></head><body>${renderKit(k)}<script>
const C=${cfg};
document.querySelectorAll('form[data-kind]').forEach(f=>f.onsubmit=async e=>{e.preventDefault();const b=Object.fromEntries(new FormData(f));if(b.website){f.innerHTML='<p>'+C.ok+'</p>';return}delete b.website;b.slug=C.s;b.kind=f.dataset.kind;if(!b.event_date)delete b.event_date;
try{const r=await fetch(C.u+'/rest/v1/leads',{method:'POST',headers:{apikey:C.k,Authorization:'Bearer '+C.k,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(b)});f.innerHTML='<p>'+(r.ok?C.ok:C.err)+'</p>'}catch(_){f.innerHTML='<p>'+C.err+'</p>'}});
<\/script></body></html>`;
}

function renderBioPage(k, o = {}) {
  const title = esc(k.name || 'Artist') + (k.genre ? ' | ' + esc(k.genre) : ' | Links');
  const d = esc((k.tagline || k.bio_subtitle || k.bio_pt || k.bio_en || '').replace(/\s+/g, ' ').slice(0, 160));
  const ogImg = safe(k.bio_rel_cover) || safe(k.bio_avatar) || safe(k.cover);
  const epkUrl = o.epkUrl || (o.slug ? '/' + o.slug : '/');
  return `<!DOCTYPE html><html lang="${k.lang === 'pt' ? 'pt-BR' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${d}"><meta property="og:title" content="${title}"><meta property="og:description" content="${d}"><meta property="og:type" content="website">${o.url ? `<meta property="og:url" content="${esc(o.url)}">` : ''}${ogImg ? `<meta property="og:image" content="${esc(ogImg)}">` : ''}<meta name="twitter:card" content="summary_large_image"><link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@500;600;700;800&family=Playfair+Display:wght@700;900&family=Plus+Jakarta+Sans:wght@500;600;700;800;900&display=swap" rel="stylesheet"><style>${BIO_CSS}body{margin:0}</style></head><body>${renderBio(k, { epkUrl, isPreview: false })}</body></html>`;
}

return { renderKit, renderPage, renderBio, renderBioPage, KIT_CSS, BIO_CSS, slugify, cssUrl, esc };
});
