/* Sistema de Gestão da Medicina Preventiva · Mast · v8.0.0 · gerado por build.sh */
'use strict';
/* ---- src/2_base.js ---- */
/* ===================== Utilitários ===================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const clone = o => JSON.parse(JSON.stringify(o));
const TZ = 'America/Sao_Paulo';
function hojeSP() { return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
function agoraHM() { return new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()); }
const d2u = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const u2d = t => new Date(t).toISOString().slice(0, 10);
const addDias = (s, n) => u2d(d2u(s) + n * 864e5);
const diaSemana = s => new Date(d2u(s)).getUTCDay();
const inicioSemana = s => addDias(s, -((diaSemana(s) + 6) % 7));
const inicioMes = s => s.slice(0, 8) + '01';
const fimMes = s => { const [y, m] = s.split('-').map(Number); return u2d(Date.UTC(y, m, 0)); };
const addMeses = (s, n) => { const [y, m] = s.split('-').map(Number); return u2d(Date.UTC(y, m - 1 + n, 1)); };
const fmtData = s => { if (!s) return ''; const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; };
const DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const MESES_C = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const fmtDataDia = s => `${DIAS[diaSemana(s)]}, ${fmtData(s)}`;
const fmtMes = ym => { const [y, m] = ym.split('-'); return `${MESES_C[+m - 1]}/${y.slice(2)}`; };
const fmtMesLongo = ym => { const [y, m] = ym.split('-'); const t = MESES[+m - 1]; return `${t[0].toUpperCase() + t.slice(1)} de ${y}`; };
const fmtMoeda = v => v == null || v === '' || isNaN(v) ? '—' : Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const fmtNum = v => Number(v).toLocaleString('pt-BR');
const fmtPct = (a, b) => b ? (a / b * 100).toLocaleString('pt-BR', { maximumFractionDigits: 0 }) + '%' : 'Sem dados';
function fmtDataHora(iso) {
  if (!iso || isNaN(new Date(iso))) return '';
  return new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
}
function parseValor(s) {
  if (s == null) return NaN; s = String(s).replace(/R\$|\s/g, '');
  if (s === '') return NaN;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : NaN;
}
const valorTxt = v => v == null || v === '' ? '' : Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const emailOk = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
const soDig = s => String(s || '').replace(/\D/g, '');
function cnpjValido(c) {
  c = soDig(c); if (c.length !== 14 || /^(\d)\1+$/.test(c)) return false;
  const calc = n => { let s = 0, p = n - 7; for (let i = 0; i < n; i++) { s += +c[i] * p--; if (p < 2) p = 9; } const r = s % 11; return r < 2 ? 0 : 11 - r; };
  return calc(12) === +c[12] && calc(13) === +c[13];
}
function gerarCNPJ(base12) {
  const c = base12.split('').map(Number);
  const dv = n => { let s = 0, p = n - 7; for (let i = 0; i < n; i++) { s += c[i] * p--; if (p < 2) p = 9; } const r = s % 11; return r < 2 ? 0 : 11 - r; };
  c.push(dv(12)); c.push(dv(13)); const t = c.join('');
  return `${t.slice(0, 2)}.${t.slice(2, 5)}.${t.slice(5, 8)}/${t.slice(8, 12)}-${t.slice(12)}`;
}
const fmtCNPJ = c => { c = soDig(c); return c.length === 14 ? `${c.slice(0, 2)}.${c.slice(2, 5)}.${c.slice(5, 8)}/${c.slice(8, 12)}-${c.slice(12)}` : c; };

/* ===================== Domínio ===================== */
const VINCULOS = ['Ocupacional', 'Consultoria', 'Zenith', 'Prospect', 'Contratação Pontual', 'Outros'];
const TIPOS_CLIENTE = ['Ouro', 'Prata', 'Bronze'];
const MODALIDADES = { presencial: 'Presencial', online: 'On-line', hibrida: 'Híbrida' };
const STATUS = { precificacao: 'Em precificação', aprovacao: 'Aguardando aprovação', agendada: 'Agendada', realizada: 'Realizada', cancelada: 'Cancelada' };
const STATUS_LONGO = { precificacao: 'Em precificação', aprovacao: 'Aguardando aprovação do cliente', agendada: 'Agendada', realizada: 'Realizada', cancelada: 'Cancelada' };
const PRE_AGENDA = ['precificacao', 'aprovacao'];
const TIPO_REUNIAO = { call: 'Call', presencial: 'Presencial', telefone: 'Contato telefônico' };
const FORMA_PAG = { RPA: 'RPA', NF: 'Nota Fiscal' };
const TIPO_PROF = { interno: 'Profissional interno', externo: 'Profissional externo', empresa: 'Empresa prestadora' };
const TIPO_PROF_C = { interno: 'Interno', externo: 'Externo', empresa: 'Empresa' };
const TIPO_DESP = { servico_terceiro: 'Serviço de terceiro', alimentacao: 'Alimentação', transporte: 'Transporte', outros: 'Outros' };

const PERMS = [
  { grupo: 'Ações de Saúde', itens: [
    ['acoes_acessar', 'Acessar Ações de Saúde', []],
    ['pend_ver', 'Visualizar Pendências', ['acoes_acessar']],
    ['acoes_cadastrar', 'Cadastrar ações', ['acoes_acessar']],
    ['acoes_editar', 'Editar ações', ['acoes_acessar']],
    ['acoes_reagendar', 'Reagendar', ['acoes_acessar']],
    ['acoes_cancelar', 'Cancelar', ['acoes_acessar']],
    ['acoes_realizar', 'Registrar realização', ['acoes_acessar']],
  ] },
  { grupo: 'Valores das ações', itens: [
    ['valores_ver', 'Visualizar valores', ['acoes_acessar']],
    ['valores_editar', 'Preencher/editar valores', ['valores_ver', 'acoes_realizar']],
  ] },
  { grupo: 'Pagamento a prestadores', itens: [
    ['pag_registrar', 'Registrar solicitação de pagamento a prestadores', ['acoes_acessar']],
  ] },
  { grupo: 'Cadastros', itens: [
    ['cad_consultar', 'Consultar cadastros', []],
    ['cad_gerenciar', 'Gerenciar cadastros', ['cad_consultar']],
    ['cad_importar', 'Importar clientes', ['cad_gerenciar']],
    ['cad_inativar', 'Inativar e reativar clientes ou acompanhamento de Comitês', ['cad_gerenciar']],
  ] },
  { grupo: 'Exportações', itens: [
    ['exp_programacao', 'Exportar programação', ['acoes_acessar']],
    ['exp_completa', 'Exportar listagem de ações', ['acoes_acessar']],
    ['exp_financeiro', 'Incluir dados financeiros nas exportações', ['exp_completa', 'valores_ver']],
  ] },
  { grupo: 'Avaliações / CSAT', itens: [
    ['csat_ver', 'Visualizar indicadores de CSAT', []],
    ['csat_detalhe', 'Consultar avaliações detalhadas e comentários', ['csat_ver']],
    ['csat_importar', 'Importar avaliações', ['csat_detalhe']],
    ['csat_revisar', 'Revisar vínculos e conflitos', ['csat_detalhe', 'acoes_acessar']],
    ['csat_excluir', 'Excluir ou reincluir avaliações nos cálculos', ['csat_revisar']],
    ['csat_exportar', 'Exportar avaliações', ['csat_detalhe']],
  ] },
  { grupo: 'Comitês de Saúde', itens: [
    ['com_ver', 'Consultar Comitês', []],
    ['com_gerenciar', 'Gerenciar Comitês (planejamento, preparação, encaminhamentos)', ['com_ver']],
    ['com_resultado', 'Registrar resultados, justificativas e exclusões de Comitês', ['com_ver']],
    ['com_importar', 'Importar cronograma histórico de Comitês', ['com_gerenciar']],
  ] },
  { grupo: 'Sinistralidade', itens: [
    ['sin_ver', 'Consultar Sinistralidade', []],
    ['sin_gerenciar', 'Gerenciar Sinistralidade (obrigações, bases, envios)', ['sin_ver']],
    ['sin_justificar', 'Registrar justificativas e acionamentos do Relacionamento', ['sin_ver']],
  ] },
  { grupo: 'Indicadores', itens: [
    ['ind_operacionais', 'Visualizar indicadores de Ações (operacionais)', []],
    ['ind_financeiros', 'Visualizar indicadores financeiros', ['ind_operacionais', 'valores_ver']],
    ['ind_comites', 'Visualizar indicadores de Comitês', []],
    ['ind_sinistro', 'Visualizar indicadores de Sinistralidade', []],
    ['ind_gestao', 'Registrar justificativas e revisões dos indicadores estratégicos', []],
  ] },
  { grupo: 'Jornada do Cliente', itens: [
    ['jor_ver', 'Visualizar Jornada do Cliente', []],
    ['jor_pdf_interno', 'Exportar PDF interno da Jornada', ['jor_ver']],
    ['jor_pdf_cliente', 'Exportar PDF e roadmap da Jornada para o cliente', ['jor_ver']],
    ['jor_aderencia', 'Ver aderência às entregas do cliente (uso interno)', ['jor_ver']],
  ] },
];
const PERM_DEPS = {}, PERM_LABEL = {};
PERMS.forEach(g => g.itens.forEach(([k, l, d]) => { PERM_DEPS[k] = d; PERM_LABEL[k] = l; }));
const TODAS_PERMS = Object.keys(PERM_DEPS);

/* ===================== Estado ===================== */
/* v8.0: os dados vêm do Supabase (ver 95_nuvem.js). Nada operacional é guardado no navegador. */
let DB = null;
function filtrosPadrao() { const h = hojeSP(); return { de: inicioMes(h), ate: fimMes(h), atalho: 'mes', q: '', clienteId: '', unidadeId: '', vinculo: '', tipoCliente: '', modalidade: '', categoriaId: '', prof: '', status: '', pend: false, prevPer: null }; }
const ui = {
  userId: '', view: 'lista', f: filtrosPadrao(), pagina: 1,
  draft: null, draftKey: null, editando: null, encerrando: false, enc: null,
  drawer: false, fDraft: null, pf: null, origem: 'acoes', navAberta: false, pagEdit: null, pagDraft: null,
  cadTab: 'clientes', cadCliente: null, cadQ: '', importacao: null,
  ind: null, userDraft: null, userDraftKey: null,
};

const byId = (arr, id) => arr.find(x => x.id === id);
const cli = id => byId(DB.clientes, id);
const uni = id => byId(DB.unidades, id);
const prof = id => byId(DB.profissionais, id);
const cat = id => byId(DB.categorias, id);
const tipoA = id => byId(DB.tiposAcao, id);
const usr = () => NUVEM.eu || USUARIO_VAZIO;

function temPerm(u, k, vis = new Set()) {
  if (!u || !u.ativo) return false;
  if (u.perfil === 'ADM') return true;
  if (!u.perms.includes(k) || vis.has(k)) return false;
  vis.add(k);
  return PERM_DEPS[k].every(d => temPerm(u, d, vis));
}
const pode = k => temPerm(usr(), k);
const ehAdm = () => usr().perfil === 'ADM' && usr().ativo;

function pendente(a) {
  if (a.status !== 'agendada') return false;
  const h = hojeSP();
  return a.data < h || (a.data === h && a.fim <= agoraHM());
}
const PEND = {
  realizacao: 'Realização não atualizada',
  endereco: 'Endereço não informado',
  link: 'Link não informado',
  profissional: 'Profissional/prestador não definido',
  telefone: 'Telefone do cliente não informado',
  emailCliente: 'E-mail do cliente não informado',
  emailGestor: 'E-mail do gestor de Relacionamento não informado',
  participantes: 'Participantes não informados',
  pagamento: 'Solicitação de pagamento ao prestador não registrada',
};
const PEND_CAMPO = { endereco: 'f_endereco', link: 'f_link', profissional: 'f_profAdd', telefone: 'f_contatoTel', emailCliente: 'f_contatoEmail', emailGestor: 'f_gestorEmail', realizacao: 'e_dataEfetiva', participantes: 'e_participantes', pagamento: 'pg_0_forma' };
const vazio = v => v == null || String(v).trim() === '';
/* Pendências calculadas a partir dos dados da ação (sem base paralela). */
function pendenciasAcao(a) {
  const r = [];
  if (a.status === 'agendada') {
    if (pendente(a)) r.push('realizacao');
    if (['presencial', 'hibrida'].includes(a.modalidade) && vazio(a.endereco)) r.push('endereco');
    if (['online', 'hibrida'].includes(a.modalidade) && vazio(a.link)) r.push('link');
    if (!a.profissionais || !a.profissionais.length) r.push('profissional');
    if (vazio(a.contatoTel)) r.push('telefone');
    if (vazio(a.contatoEmail)) r.push('emailCliente');
    if (vazio(a.gestorEmail)) r.push('emailGestor');
  } else if (a.status === 'realizada') {
    if (!a.realizacao || vazio(a.realizacao.participantes)) r.push('participantes');
    if (prestadoresSemPagamento(a).length) r.push('pagamento');
  }
  return r;
}
/* Prestadores externos e empresas prestadoras da ação. */
const externosAcao = a => (a.profissionais || []).map(prof).filter(p => p && p.tipo !== 'interno');
const pagDe = (a, pid) => (a.pagamentos || []).find(x => x.profissionalId === pid) || { profissionalId: pid, forma: '', dataNF: '', chamado: '', dataAbertura: '' };
const pagCompleto = g => !!g.forma && !vazio(g.chamado) && !vazio(g.dataAbertura) && (g.forma !== 'NF' || !vazio(g.dataNF));
function prestadoresSemPagamento(a) { return a.status === 'realizada' ? externosAcao(a).filter(p => !pagCompleto(pagDe(a, p.id))) : []; }
/* Dias úteis: sábados, domingos e feriados nacionais (incluindo Sexta-feira Santa). */
function pascoa(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1; return u2d(Date.UTC(y, mes - 1, dia)); }
const _fer = {};
function feriados(y) { const ex = (DB && DB.config && DB.config.feriadosExtras || []).map(f => f.data).filter(d => d.startsWith(y + '-')); return new Set([...feriadosNacionais(y), ...ex]); }
function feriadosNacionais(y) { return _fer[y] || (_fer[y] = new Set([`${y}-01-01`, addDias(pascoa(y), -2), `${y}-04-21`, `${y}-05-01`, `${y}-09-07`, `${y}-10-12`, `${y}-11-02`, `${y}-11-15`, `${y}-11-20`, `${y}-12-25`])); }
function addDiasUteis(s, n) { let d = s, c = 0; while (c < n) { d = addDias(d, 1); const w = diaSemana(d); if (w === 0 || w === 6 || feriados(+d.slice(0, 4)).has(d)) continue; c++; } return d; }
function basePagamento(a, g) { if (g.forma === 'NF') return g.dataNF || ''; if (g.forma === 'RPA') return a.realizacao?.dataEfetiva || ''; return ''; }
function dataPagamento(a, g) { const b = basePagamento(a, g); return b ? addDiasUteis(b, 15) : ''; }
/* Link do evento vazio a 7 dias ou menos do evento: pendência urgente. */
function linkUrgente(a) { if (a.status !== 'agendada' || !['online', 'hibrida'].includes(a.modalidade) || !vazio(a.link)) return false; const d = Math.round((d2u(a.data) - d2u(hojeSP())) / 864e5); return d >= 0 && d <= 7; }
function textoPend(a, k) {
  if (k === 'link' && linkUrgente(a)) { const d = Math.round((d2u(a.data) - d2u(hojeSP())) / 864e5); return `${PEND.link} — urgente, evento ${d === 0 ? 'hoje' : d === 1 ? 'amanhã' : 'em ' + d + ' dias'}`; }
  if (k === 'pagamento') return `${PEND.pagamento}: ${prestadoresSemPagamento(a).map(p => p.nome).join(', ')}`;
  return PEND[k];
}
/* Operação que o usuário atual pode fazer para resolver a pendência. */
function podeResolver(k) { return k === 'pagamento' ? pode('pag_registrar') : k === 'realizacao' || k === 'participantes' ? pode('acoes_realizar') : pode('acoes_editar'); }
function acoesComPendencia(lista) { return (lista || DB.acoes).filter(a => pendenciasAcao(a).length); }
function contadorPendencias() { return (pode('pend_ver') ? acoesComPendencia().length : 0) + pendOutrosModulos().length; }
function dataRef(a) { return a.status === 'realizada' && a.realizacao && a.realizacao.dataEfetiva ? a.realizacao.dataEfetiva : a.data; }
function gastoTotal(r) { if (!r || r.houveGasto == null) return null; if (r.houveGasto === false) return 0; return r.despesas.reduce((s, d) => s + (Number(d.valor) || 0), 0); }
function profsTxt(a) { return a.profissionais.map(id => prof(id)?.nome || '—').join('; '); }

/* ===================== Interface comum ===================== */
function toastAgora(msg, tipo = '') {
  const t = document.createElement('div'); t.className = 'toast ' + tipo; t.textContent = msg; t.setAttribute('role', 'status');
  $('#toasts').appendChild(t); while ($('#toasts').children.length > 3) $('#toasts').firstElementChild.remove(); setTimeout(() => t.remove(), tipo === 'err' ? 7000 : 4200);
}
let modalOnClose = null;
function abrirModal({ titulo, corpo, rodape, wide = false, onBind }) {
  $('#modalRoot').innerHTML = `<div class="overlay" data-a="modal-fundo"><div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="mdlT">
    <div class="modal-h"><h2 id="mdlT">${titulo}</h2><button class="x" data-a="modal-fechar" aria-label="Fechar">×</button></div>
    <div class="modal-b">${corpo}</div>${rodape ? `<div class="modal-f">${rodape}</div>` : ''}</div></div>`;
  onBind && onBind($('#modalRoot .modal'));
  const f = $('#modalRoot .modal input:not([type=hidden]):not([disabled]), #modalRoot .modal select, #modalRoot .modal textarea');
  f && f.focus();
}
function fecharModal() { $('#modalRoot').innerHTML = ''; modalOnClose && modalOnClose(); modalOnClose = null; }
function badgeStatus(a) {
  return `<span class="badge st-${a.status}">${STATUS[a.status]}</span>` + (pendente(a) ? ` <span class="badge st-pendente" title="Data passou e a ação continua como Agendada">Atualização pendente</span>` : '');
}
const badgeTC = t => t ? `<span class="badge nodot tc-${t}">${t}</span>` : '';
const tagDemo = () => ''; /* v8: base de produção sem dados de demonstração */
function fld(id, label, control, o = {}) {
  return `<div class="fld ${o.cls || ''}" id="w_${id}" ${o.hidden ? 'hidden' : ''}>
    <label for="${id}">${label}${o.req ? ' <span class="req" aria-hidden="true">*</span>' : ''}${o.later ? ' <span class="later">pode completar depois</span>' : ''}</label>${control}
    ${o.hint ? `<div class="hint">${o.hint}</div>` : ''}<div class="err-msg" id="err_${id}"></div></div>`;
}
function opts(list, val, vazio = 'Selecione') {
  return (vazio != null ? `<option value="">${vazio}</option>` : '') + list.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${String(v) === String(val ?? '') ? 'selected' : ''}>${esc(t)}</option>`; }).join('');
}
function radiosSN(name, val, dis) {
  const r = (v, t) => `<label><input type="radio" name="${name}" value="${v}" ${val === (v === 'sim') && val != null ? 'checked' : ''} ${dis ? 'disabled' : ''}> ${t}</label>`;
  return `<div class="radios" id="${name}" role="radiogroup">${r('sim', 'Sim')}${r('nao', 'Não')}</div>`;
}
function mostrarErros(erros, raiz = document) {
  $$('.err-msg', raiz).forEach(e => { e.textContent = ''; e.classList.remove('on'); });
  $$('.bad', raiz).forEach(e => e.classList.remove('bad'));
  const ks = Object.keys(erros);
  ks.forEach(k => {
    const m = $('#err_' + k, raiz); if (m) { m.textContent = erros[k]; m.classList.add('on'); }
    const c = $('#' + CSS.escape(k), raiz); if (c) c.classList.add('bad');
  });
  if (ks.length) { const c = $('#' + CSS.escape(ks[0]), raiz); if (c) { c.scrollIntoView({ block: 'center', behavior: 'smooth' }); const foc = c.matches('input,select,textarea') ? c : $('input,select,textarea', c); foc && foc.focus({ preventScroll: true }); } }
  return ks.length;
}

const IC = {
  acoes: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4M8.5 15l2.3 2.2 4.7-4.7"/></svg>',
  indicadores: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round"><path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/></svg>',
  cadastros: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
  administracao: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
  pendencias: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1z"/><path d="M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><path d="M12 10v4M12 17h.01"/></svg>',
  comites: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M3 19c0-3 2.4-5 5-5s5 2 5 5M13.5 19c.2-2.4 1.6-4 3-4 1.9 0 3.5 1.6 3.5 4"/></svg>',
  sinistralidade: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 17v-3M12 17v-6M15 17v-2"/></svg>',
  jornada: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6h8a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h8"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  baixar: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  mais: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  voltar: '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
};
/* Navegação lateral: Gestão (Indicadores é a página inicial para quem tem acesso), Operação e Configuração. */
const MENUS = [
  { r: 'indicadores', g: 'Gestão', t: 'Indicadores', ok: () => pode('ind_operacionais') || pode('csat_ver') || pode('ind_comites') || pode('ind_sinistro') },
  { r: 'jornada', g: 'Gestão', t: 'Jornada do Cliente', ok: () => pode('jor_ver') },
  { r: 'acoes', g: 'Operação', t: 'Ações de Saúde', ok: () => pode('acoes_acessar') },
  { r: 'comites', g: 'Operação', t: 'Comitês de Saúde', ok: () => pode('com_ver') },
  { r: 'sinistralidade', g: 'Operação', t: 'Sinistralidade', ok: () => pode('sin_ver') },
  { r: 'pendencias', g: 'Operação', t: 'Pendências', ok: () => pode('pend_ver') || pode('com_ver') || pode('sin_ver') },
  { r: 'cadastros', g: 'Configuração', t: 'Cadastros', ok: () => pode('cad_consultar') },
  { r: 'administracao', g: 'Configuração', t: 'Administração', ok: () => ehAdm() },
];
/* ---- src/3_acoes.js ---- */
/* ===================== Navegação ===================== */
function rotaAtual() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h) { const m = MENUS.find(x => x.ok()); return m ? { menu: m.r, page: m.r } : { menu: null, page: 'semacesso' }; }
  if (h === 'nova-acao') return { menu: 'acoes', page: 'nova' };
  if (h === 'pendencias') return { menu: 'pendencias', page: 'pendencias' };
  if (h.startsWith('acao-')) return { menu: ui.origem === 'pendencias' && pode('pend_ver') ? 'pendencias' : 'acoes', page: 'acao', id: h.slice(5) };
  if (h === 'avaliacoes') return { menu: 'acoes', page: 'avaliacoes' };
  if (h === 'indicadores-acoes') return { menu: 'indicadores', page: 'indAcoes' };
  if (h.startsWith('indicador-')) return { menu: 'indicadores', page: 'indicador', id: h.slice(10) };
  if (h.startsWith('comite-')) return { menu: 'comites', page: 'comite', id: h.slice(7) };
  if (h.startsWith('sin-')) return { menu: 'sinistralidade', page: 'sinobrig', id: h.slice(4) };
  if (h === 'novo-usuario') return { menu: 'administracao', page: 'usuario', id: null };
  if (h.startsWith('usuario-')) return { menu: 'administracao', page: 'usuario', id: h.slice(8) };
  if (h.startsWith('pessoa-')) return { menu: 'administracao', page: 'pessoa', id: h.slice(7) };
  if (MENUS.some(m => m.r === h)) return { menu: h, page: h };
  return { menu: null, page: 'naoencontrada' };
}
function ir(h) { if ((location.hash || '#') === '#' + h) render(); else location.hash = h; }

function iniciais(n) { return String(n || '').split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase(); }
function renderTopo() {
  const u = usr();
  $('#userWrap').innerHTML = `<button class="user-btn" data-a="user-menu" aria-haspopup="true" aria-expanded="false" aria-controls="userMenu">
      <span class="avatar" aria-hidden="true">${esc(iniciais(u.nome))}</span><span class="u-t"><b>${esc(u.nome)}</b><small>${u.perfil === 'ADM' ? 'ADM Master' : 'Usuário'}</small></span>${IC_SETA}</button>
    <div class="menu user-menu" id="userMenu" hidden>
      <div class="um-id"><b>${esc(u.nome)}</b><span>${esc(u.email)}</span><span>${u.perfil === 'ADM' ? 'ADM Master · acesso completo' : 'Usuário · permissões individuais'}</span></div>
      <div class="um-demo"><p class="hint">Sessão autenticada no Supabase. Os dados ficam no banco da Mast, não neste navegador.</p>
        <button class="btn btn-sm" data-a="sair">Sair</button></div>
    </div>`;
}
function renderMenu(menu) {
  const itens = MENUS.filter(m => m.ok()), nPend = contadorPendencias();
  ui.navAberta = false; $('#side').classList.remove('open'); $('#sideOv').classList.remove('open'); $('#navToggle').setAttribute('aria-expanded', 'false');
  const grupos = [...new Set(itens.map(m => m.g))];
  $('#nav').innerHTML = grupos.map(g => `<div class="nav-g">${g}</div>` + itens.filter(m => m.g === g).map(m => `<a href="#${m.r}" data-r="${m.r}" class="${m.r === menu ? 'on' : ''}" ${m.r === menu ? 'aria-current="page"' : ''}>${IC[m.r]}<span>${m.t}</span>${m.r === 'pendencias' && nPend ? `<span class="cnt" title="${nPend} ${nPend === 1 ? 'registro afetado' : 'registros afetados'}" aria-label="${nPend} ${nPend === 1 ? 'registro afetado' : 'registros afetados'}">${nPend}</span>` : ''}</a>`).join('')).join('');
  const m = MENUS.find(x => x.r === menu); $('#tbCtx').innerHTML = m ? `<span>${m.g}</span><span aria-hidden="true">›</span><b>${m.t}</b>` : '';
}
function semAcesso(msg) {
  const m = MENUS.find(x => x.ok());
  return `<div class="panel empty"><b>${msg || 'Este usuário não tem acesso a esta área.'}</b>
    ${m ? `<a class="btn" href="#${m.r}">Ir para ${m.t}</a>` : 'Nenhuma área foi liberada para este usuário. Solicite permissões ao administrador.'}</div>`;
}
function render() {
  if (!NUVEM.pronto) return;
  const r = rotaAtual();
  renderTopo();
  const menuOk = r.menu ? MENUS.find(m => m.r === r.menu)?.ok() : false;
  renderMenu(menuOk ? r.menu : null);
  if (r.page === 'acoes' || r.page === 'pendencias') ui.origem = r.page;
  const main = $('#main');
  let html;
  if (r.page === 'semacesso') html = semAcesso('Nenhuma área foi liberada para este usuário.');
  else if (r.page === 'naoencontrada') html = semAcesso('Página não encontrada.');
  else if (!menuOk) html = semAcesso();
  else if (r.page === 'acoes') html = paginaAcoes();
  else if (r.page === 'pendencias') html = paginaPendencias();
  else if (r.page === 'nova') html = paginaAcao(null);
  else if (r.page === 'acao') html = paginaAcao(r.id);
  else if (r.page === 'indicadores') html = paginaIndicadores();
  else if (r.page === 'cadastros') html = paginaCadastros();
  else if (r.page === 'administracao') html = paginaAdmin();
  else if (r.page === 'usuario') html = paginaUsuario(r.id);
  else if (PAGINAS[r.page]) html = PAGINAS[r.page](r);
  main.innerHTML = html;
  posRender[r.page] && posRender[r.page](r);
}
const posRender = {};
const PAGINAS = {};

/* ===================== Ações de Saúde: listagem ===================== */
const POR_PAGINA = 15;
const FILTROS_ADIC = [['clienteId', 'Cliente'], ['unidadeId', 'Unidade'], ['vinculo', 'Vínculo'], ['tipoCliente', 'Tipo de Cliente'], ['modalidade', 'Modalidade'], ['categoriaId', 'Categoria'], ['prof', 'Profissional']];
const STATUS_PL = { precificacao: 'Em precificação', aprovacao: 'Aguardando aprovação', agendada: 'Agendadas', realizada: 'Realizadas', cancelada: 'Canceladas' };
const IC_ALERTA = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>';
const IC_BUSCA = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
const IC_FILTRO = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18M6 12h12M10 19h4"/></svg>';
const IC_SETA = '<svg viewBox="0 0 24 24" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:14px;height:14px"><path d="m6 9 6 6 6-6"/></svg>';
const IC_EV = {
  realizada: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
  cancelada: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
};

function filtrarAcoes(f, o = {}) {
  const q = norm(f.q);
  return DB.acoes.filter(a => {
    if (!o.semPeriodo) { if (f.de && a.data < f.de) return false; if (f.ate && a.data > f.ate) return false; }
    if (q) { const c = cli(a.clienteId), u = uni(a.unidadeId); if (!(norm(c?.nome).includes(q) || norm(u?.nome).includes(q) || norm(a.chamado).includes(q))) return false; }
    if (f.clienteId && a.clienteId !== f.clienteId) return false;
    if (f.unidadeId && a.unidadeId !== f.unidadeId) return false;
    if (f.vinculo && a.vinculo !== f.vinculo) return false;
    if (f.tipoCliente && !(a.vinculo === 'Consultoria' && a.tipoCliente === f.tipoCliente)) return false;
    if (f.modalidade && a.modalidade !== f.modalidade) return false;
    if (f.categoriaId && a.categoriaId !== f.categoriaId) return false;
    if (f.prof && !a.profissionais.includes(f.prof)) return false;
    if (!o.semPend && f.pend && !pendente(a)) return false;
    if (!o.semStatus && f.status && a.status !== f.status) return false;
    if (o.statusSet && !o.statusSet.includes(a.status)) return false;
    return true;
  }).sort((a, b) => (a.data + a.inicio).localeCompare(b.data + b.inicio));
}
function opcoesProf(val, vazio = 'Todos') {
  return `<option value="">${vazio}</option>` + ['interno', 'externo', 'empresa'].map(t => `<optgroup label="${TIPO_PROF[t]}">` +
    DB.profissionais.filter(p => p.tipo === t).map(p => `<option value="${p.id}" ${val === p.id ? 'selected' : ''}>${esc(p.nome)}${p.ativo ? '' : ' (inativo)'}</option>`).join('') + '</optgroup>').join('');
}
const nAdic = f => FILTROS_ADIC.filter(([k]) => f[k]).length;
function rotuloFiltro(k, v) {
  if (k === 'clienteId') return cli(v)?.nome; if (k === 'unidadeId') return uni(v)?.nome; if (k === 'modalidade') return MODALIDADES[v];
  if (k === 'categoriaId') return cat(v)?.nome; if (k === 'prof') return prof(v)?.nome; return v;
}
function textoPeriodo(f) {
  if (!f.de && !f.ate) return 'todo o período';
  if (f.de && f.ate) return f.de === f.ate ? fmtData(f.de) : `${fmtData(f.de)} a ${fmtData(f.ate)}`;
  return f.de ? `a partir de ${fmtData(f.de)}` : `até ${fmtData(f.ate)}`;
}
const curto = s => s ? s.slice(8) + '/' + s.slice(5, 7) : '';

function paginaAcoes() {
  const itensExp = [];
  if (pode('exp_programacao')) itensExp.push(`<button role="menuitem" data-a="exp-prog">Exportar programação<small>Período e filtros atuais, sem valores</small></button>`);
  if (pode('exp_completa')) itensExp.push(`<button role="menuitem" data-a="exp-completa">Exportar listagem completa<small>Todas as informações autorizadas</small></button>`);
  return `
  <div class="ah-head">
    <div style="min-width:0"><h1 class="pg-t">Ações de Saúde</h1><p class="ah-sub" id="contagem" aria-live="polite"></p></div>
    <div class="actions">
      ${itensExp.length ? `<div class="menu-wrap"><button class="btn" id="btnExp" data-a="exp-menu" aria-haspopup="menu" aria-expanded="false" aria-controls="menuExp">${IC.baixar}Exportar${IC_SETA}</button>
        <div class="menu" id="menuExp" role="menu" aria-label="Opções de exportação" hidden>${itensExp.join('')}</div></div>` : ''}
      ${pode('csat_detalhe') ? `<button class="btn" data-a="csa-ir-vincular">Avaliações (CSAT)${csatAguardandoTotal() ? ` <span class="tab-n">${csatAguardandoTotal()} a vincular</span>` : ''}</button>` : ''}
      ${pode('acoes_cadastrar') ? `<a class="btn btn-p" href="#nova-acao">${IC.mais}Nova ação</a>` : ''}
    </div>
  </div>
  <section class="sum" aria-label="Resumo da consulta"><div class="sum-cards" id="sumCards"></div></section>
  <section class="qbar" aria-label="Consulta">
    <div class="search"><label for="f_q" class="sr">Pesquisar por cliente, unidade ou número do chamado</label>${IC_BUSCA}
      <input type="search" class="inp" id="f_q" data-f="q" value="${esc(ui.f.q)}" placeholder="Buscar cliente ou chamado" autocomplete="off"></div>
    <div class="per-wrap">
      <div class="per" role="group" aria-label="Período" id="perGrupo"></div>
      <div class="per-pop" id="perPop" hidden role="dialog" aria-label="Período personalizado">
        <div class="grid">
          ${fld('p_de', 'Data inicial', `<input type="date" class="inp" id="p_de">`, { cls: 'c6' })}
          ${fld('p_ate', 'Data final', `<input type="date" class="inp" id="p_ate">`, { cls: 'c6' })}
        </div>
        <div class="per-pop-f"><button class="btn btn-sm" data-a="per-cancelar">Cancelar</button><button class="btn btn-sm btn-p" data-a="per-aplicar">Aplicar período</button></div>
      </div>
    </div>
    <button class="btn" id="btnFiltros" data-a="filtros-abrir" aria-haspopup="dialog">${IC_FILTRO}Filtros<span id="nFiltros"></span></button>
    <div class="seg" role="group" aria-label="Visualização">
      <button data-a="view" data-v="lista" class="${ui.view === 'lista' ? 'on' : ''}" aria-pressed="${ui.view === 'lista'}">Lista</button>
      <button data-a="view" data-v="calendario" class="${ui.view === 'calendario' ? 'on' : ''}" aria-pressed="${ui.view === 'calendario'}">Calendário</button>
    </div>
  </section>
  <div id="chips"></div>
  <section id="resultados" class="res"></section>
  ${ui.drawer ? drawerHTML() : ''}`;
}
posRender.acoes = () => { renderResultados(); if (ui.drawer) $('#d_clienteId')?.focus(); };

const IC_SC = {
  precificacao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7M8.5 11h1M12 11h1M15.5 11h0M8.5 15h1M12 15h1M15.5 15h0"/></svg>',
  aprovacao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h10M7 21h10M8 3v3a4 4 0 0 0 8 0V3M8 21v-3a4 4 0 0 1 8 0v3"/></svg>',
  agendada: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/></svg>',
  realizada: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.7 2.5L16 9.5"/></svg>',
  cancelada: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg>',
};
function renderResultados() {
  if (!$('#resultados')) return;
  const f = ui.f;
  const lista = filtrarAcoes(f);
  const ops = [['semana', 'Esta semana'], ['proxima', 'Próxima semana'], ['mes', 'Este mês']];
  const custom = !['semana', 'proxima', 'mes'].includes(f.atalho);
  $('#perGrupo').innerHTML = ops.map(([k, t]) => `<button data-a="atalho" data-v="${k}" class="${f.atalho === k ? 'on' : ''}" aria-pressed="${f.atalho === k}">${t}</button>`).join('') +
    `<button data-a="per-custom" class="${custom ? 'on' : ''}" aria-pressed="${custom}" aria-expanded="false" aria-controls="perPop" title="Escolher data inicial e final">${custom ? (f.de || f.ate ? `${curto(f.de) || '…'} – ${curto(f.ate) || '…'}` : 'Todo o período') : 'Personalizado'}${IC_SETA}</button>`;
  const n = nAdic(f);
  $('#nFiltros').innerHTML = n ? ` <span class="count-pill" aria-label="${n} ${n === 1 ? 'filtro ativo' : 'filtros ativos'}">${n}</span>` : '';
  $('#chips').innerHTML = n ? `<div class="chipsbar" aria-label="Filtros adicionais ativos">${FILTROS_ADIC.filter(([k]) => f[k]).map(([k, t]) =>
    `<span class="fchip"><span title="${esc(t + ': ' + rotuloFiltro(k, f[k]))}">${t}: ${esc(rotuloFiltro(k, f[k]))}</span><button data-a="chip-rem" data-k="${k}" aria-label="Remover filtro ${t}">×</button></span>`).join('')}
    ${n > 1 ? `<button class="linkbtn small" data-a="adic-limpar">Limpar filtros adicionais</button>` : ''}</div>` : '';
  // Resumo: período, busca e filtros adicionais, antes do filtro de status
  const base = filtrarAcoes(f, { semStatus: true, semPend: true });
  const cont = {}; Object.keys(STATUS).forEach(st => cont[st] = base.filter(a => a.status === st).length);
  const nPend = base.filter(a => pendenciasAcao(a).length).length;
  const card = (k, t) => `<button class="sc sc-${k} ${f.status === k ? 'on' : ''}" data-a="status" data-v="${k}" aria-pressed="${f.status === k}">
      <span class="sc-l">${IC_SC[k]}${t}</span><span class="sc-n">${fmtNum(cont[k])}</span><span class="sc-s">${f.status === k ? 'Filtro aplicado · clique para remover' : 'Filtrar a consulta'}</span></button>`;
  $('#sumCards').innerHTML = card('precificacao', 'Em precificação') + card('aprovacao', 'Aguardando aprovação do cliente') + card('agendada', 'Agendadas') + card('realizada', 'Realizadas') + card('cancelada', 'Canceladas') +
    (pode('pend_ver')
      ? `<button class="sc sc-pend" data-a="ir-pend"><span class="sc-l">${IC_ALERTA}Com pendências</span><span class="sc-n">${fmtNum(nPend)}</span><span class="sc-s">Abrir a Central de Pendências</span></button>`
      : `<div class="sc sc-pend sc-static"><span class="sc-l">${IC_ALERTA}Com pendências</span><span class="sc-n">${fmtNum(nPend)}</span><span class="sc-s">Sinalizadas na tabela</span></div>`);
  const stTxt = f.status ? ` · somente ${STATUS_PL[f.status].toLowerCase()} <button class="linkbtn small" data-a="status" data-v="">Todos os status</button>` : '';
  $('#contagem').innerHTML = `Período: ${esc(textoPeriodo(f))} · ${lista.length} ${lista.length === 1 ? 'ação' : 'ações'}${stTxt}`;
  $('#resultados').innerHTML = ui.view === 'lista' ? tabelaAcoes(lista) : calendario(lista);
}
function vazioAcoes() {
  if (!DB.acoes.length) return `<div class="empty"><b>Nenhuma ação cadastrada.</b>${pode('acoes_cadastrar') ? '<a class="btn btn-p" href="#nova-acao" style="margin-top:10px">Cadastrar a primeira ação</a>' : 'Quando houver ações, elas aparecerão aqui.'}</div>`;
  const temFiltro = ui.f.q || nAdic(ui.f) || ui.f.status || ui.f.pend;
  if (temFiltro) return `<div class="empty"><b>Nenhum resultado para estes filtros.</b>Nenhuma ação em ${esc(textoPeriodo(ui.f))} corresponde à busca e aos filtros selecionados.<div style="margin-top:10px"><button class="btn" data-a="limpar-filtros">Limpar busca e filtros</button></div></div>`;
  return `<div class="empty"><b>Nenhuma ação neste período.</b>Não há ações programadas em ${esc(textoPeriodo(ui.f))}.<div style="margin-top:10px"><button class="btn" data-a="atalho" data-v="proxima">Ver próxima semana</button> <button class="btn" data-a="atalho" data-v="mes">Ver este mês</button></div></div>`;
}
function dataCompacta(s) { const ano = s.slice(0, 4) !== hojeSP().slice(0, 4); return `${DIAS[diaSemana(s)]}, ${curto(s)}${ano ? '/' + s.slice(0, 4) : ''}`; }
function tabelaAcoes(lista) {
  if (!lista.length) return `<div class="panel">${vazioAcoes()}</div>`;
  const pags = Math.ceil(lista.length / POR_PAGINA);
  if (ui.pagina > pags) ui.pagina = pags;
  if (ui.pagina < 1) ui.pagina = 1;
  const ini = (ui.pagina - 1) * POR_PAGINA;
  const rows = lista.slice(ini, ini + POR_PAGINA).map(a => {
    const c = cli(a.clienteId), u = uni(a.unidadeId), ps = a.profissionais.map(prof).filter(Boolean), acao = tipoA(a.tipoAcaoId)?.nome || '—';
    const linkPend = a.modalidade !== 'presencial' && !a.link && a.status === 'agendada';
    const pe = pendente(a), pk = pendenciasAcao(a);
    return `<tr class="click" data-a="abrir" data-id="${a.id}">
      <td class="dt"><span class="nowrap">${dataCompacta(a.data)}</span><div class="c-sec nowrap">${a.inicio}–${a.fim}</div></td>
      <td><div class="clamp c-cli" title="${esc(c?.nome)}">${esc(c?.nome)}</div><div class="clamp1 c-sec" title="${esc(u?.nome)}">${esc(u?.nome)}</div></td>
      <td><div class="clamp c-acao" title="${esc(acao)}">${esc(acao)}</div><div class="clamp c-sec" title="${esc(a.tema)}">${esc(a.tema)}</div></td>
      <td>${MODALIDADES[a.modalidade]}</td>
      <td><div class="prof-cell"><span class="clamp" title="${esc(ps[0]?.nome || '')}">${esc(ps[0]?.nome || '—')}</span>${ps.length > 1 ? `<button class="more" data-a="pop-prof" data-id="${a.id}" aria-expanded="false" aria-label="Ver os ${ps.length} profissionais e prestadores">+${ps.length - 1}</button>` : ''}</div></td>
      <td><div class="st-cell"><span class="badge st-${a.status}">${STATUS[a.status]}</span>${pk.length ? `<span class="pend-ic ${pe || linkUrgente(a) ? 'crit' : ''}" role="img" tabindex="0" aria-label="${esc(`${pk.length} ${pk.length === 1 ? 'pendência' : 'pendências'}: ${pk.map(k => textoPend(a, k)).join('; ')}`)}" title="${esc(pk.map(k => textoPend(a, k)).join('\n'))}">${IC_ALERTA}<span>${pk.length}</span></span>` : ''}</div></td>
      <td class="act"><a class="lnk-det" href="#acao-${a.id}" aria-label="Ver detalhes da ação ${a.id} — ${esc(c?.nome)}">Detalhes</a></td></tr>`;
  }).join('');
  return `<div class="panel"><div class="tbl-wrap"><table class="tbl tbl-acoes">
    <colgroup><col style="width:10%"><col style="width:20%"><col style="width:23%"><col style="width:9%"><col style="width:15%"><col style="width:15%"><col style="width:8%"></colgroup>
    <thead><tr><th scope="col">Data e horário</th><th scope="col">Cliente / unidade</th><th scope="col">Ação / tema</th><th scope="col">Modalidade</th><th scope="col">Profissional / prestador</th><th scope="col">Status</th><th scope="col" class="act"><span class="sr">Acesso aos detalhes</span></th></tr></thead>
    <tbody>${rows}</tbody></table></div>
    <div class="tbl-foot"><span class="tab-nums">${ini + 1}–${Math.min(ini + POR_PAGINA, lista.length)} de ${lista.length}</span>
    ${pags > 1 ? `<div class="actions"><button class="btn btn-sm" data-a="pag" data-v="-1" ${ui.pagina === 1 ? 'disabled' : ''}>Anterior</button><span class="tab-nums">Página ${ui.pagina} de ${pags}</span><button class="btn btn-sm" data-a="pag" data-v="1" ${ui.pagina === pags ? 'disabled' : ''}>Próxima</button></div>` : ''}</div></div>`;
}
function calendario(lista) {
  const ref = ui.f.de || ui.f.ate || hojeSP();
  const m0 = inicioMes(ref), m1 = fimMes(ref);
  let d = inicioSemana(m0);
  const fim = addDias(inicioSemana(m1), 6);
  const hoje = hojeSP();
  const porDia = {}; lista.forEach(a => (porDia[a.data] = porDia[a.data] || []).push(a));
  const ev = (a, longo) => {
    const pe = pendente(a), acao = tipoA(a.tipoAcaoId)?.nome || '', c = cli(a.clienteId)?.nome || '';
    const st = STATUS[a.status] + (pe ? ', precisa de atualização' : '');
    return `<button class="ev st-${a.status} ${pe ? 'pend' : ''}" data-a="abrir" data-id="${a.id}" aria-label="${esc(`${a.inicio}, ${c}, ${acao}. Status: ${st}. Abrir detalhes`)}" title="${esc(`${a.inicio}–${a.fim} · ${c} · ${acao} (${st})`)}">
      <span class="ev-l1">${pe ? IC_ALERTA : IC_EV[a.status] || ''}<b>${longo ? a.inicio + '–' + a.fim : a.inicio}</b> ${esc(c)}</span><span class="ev-l2">${esc(acao)}${longo ? ' · ' + esc(STATUS[a.status]) : ''}</span></button>`;
  };
  let cells = '';
  while (d <= fim) {
    const evs = porDia[d] || [];
    const noMes = d.slice(0, 7) === m0.slice(0, 7);
    const fora = (ui.f.de && d < ui.f.de) || (ui.f.ate && d > ui.f.ate);
    cells += `<div class="day ${!noMes ? 'out' : ''} ${fora && noMes ? 'fora' : ''} ${d === hoje ? 'hoje' : ''}"><span class="dn">${+d.slice(8)}</span>
      ${evs.slice(0, 2).map(a => ev(a)).join('')}${evs.length > 2 ? `<button class="ev-more" data-a="ver-dia" data-v="${d}" aria-label="Ver todas as ${evs.length} ações de ${fmtData(d)} na lista">+${evs.length - 2} ${evs.length - 2 === 1 ? 'ação' : 'ações'}</button>` : ''}</div>`;
    d = addDias(d, 1);
  }
  const dias = Object.keys(porDia).filter(x => x >= m0 && x <= m1).sort();
  const agenda = dias.length ? dias.map(x => `<div class="ag-day"><h3>${fmtDataDia(x)}</h3>${porDia[x].map(a => ev(a, true)).join('')}</div>`).join('') : vazioAcoes();
  const parcial = (ui.f.de && ui.f.de > m0) || (ui.f.ate && ui.f.ate < m1) || (!ui.f.de && !ui.f.ate);
  return `<div class="panel">
    <div class="cal-head"><button class="btn btn-sm" data-a="cal-mes" data-v="-1" aria-label="Mês anterior">${IC.voltar}</button>
      <h2>${fmtMesLongo(m0.slice(0, 7))}</h2>
      <button class="btn btn-sm" data-a="cal-mes" data-v="1" aria-label="Próximo mês" style="transform:scaleX(-1)">${IC.voltar}</button></div>
    ${parcial && ui.f.de ? `<div class="cal-note">Dias hachurados estão fora do período selecionado (${esc(textoPeriodo(ui.f))}). <button class="linkbtn" data-a="cal-mes" data-v="0">Mostrar o mês inteiro</button></div>` : ''}
    ${lista.length ? '' : `<div class="cal-note">Nenhuma ação corresponde à consulta neste mês.</div>`}
    <div class="cal-grid-wrap"><div class="cal">${['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'].map(x => `<div class="dow">${x}</div>`).join('')}${cells}</div></div>
    <div class="agenda">${agenda}</div>
    <div class="tbl-foot"><div class="legend"><span><i style="background:#8b6fc0"></i>Em precificação</span><span><i style="background:#10BDD0"></i>Aguardando aprovação</span><span><i style="background:#4f7cc0"></i>Agendada</span><span><i style="background:#3f9a68"></i>Realizada (✓)</span><span><i style="background:#a3aab5"></i>Cancelada (×, riscada)</span><span><i style="background:#d39b2a"></i>Precisa de atualização (alerta)</span></div></div>
  </div>`;
}
function aplicarAtalho(k) {
  const h = hojeSP(), s = inicioSemana(h);
  if (k === 'semana') { ui.f.de = s; ui.f.ate = addDias(s, 6); }
  if (k === 'proxima') { ui.f.de = addDias(s, 7); ui.f.ate = addDias(s, 13); }
  if (k === 'mes') { ui.f.de = inicioMes(h); ui.f.ate = fimMes(h); }
  ui.f.atalho = k; ui.pagina = 1;
  if (ui.f.pend) { ui.f.pend = false; ui.f.prevPer = null; }
}

/* ----- Painel lateral de filtros ----- */
function drawerHTML() {
  const d = ui.fDraft;
  const us = DB.unidades.filter(u => u.clienteId === d.clienteId);
  const prev = filtrarAcoes({ ...ui.f, ...d }).length;
  return `<div class="drawer-ov" data-a="filtros-fechar"></div>
  <aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="drwT" id="drawer">
    <div class="drawer-h"><h2 id="drwT">Filtros</h2><button class="x" data-a="filtros-fechar" aria-label="Fechar sem aplicar">×</button></div>
    <div class="drawer-b">
      ${fld('d_clienteId', 'Cliente', `<select class="inp" id="d_clienteId" data-fd="clienteId">${opts(DB.clientes.slice().sort((a, b) => a.nome.localeCompare(b.nome)).map(c => [c.id, c.nome]), d.clienteId, 'Todos')}</select>`, { cls: 'full' })}
      ${fld('d_unidadeId', 'Unidade', `<select class="inp" id="d_unidadeId" data-fd="unidadeId" ${d.clienteId ? '' : 'disabled'}>${opts(us.map(u => [u.id, u.nome]), d.unidadeId, d.clienteId ? 'Todas' : 'Escolha um cliente primeiro')}</select>`, { cls: 'full' })}
      ${fld('d_vinculo', 'Vínculo', `<select class="inp" id="d_vinculo" data-fd="vinculo">${opts(VINCULOS, d.vinculo, 'Todos')}</select>`, { cls: 'full' })}
      ${d.vinculo === 'Consultoria' ? fld('d_tipoCliente', 'Tipo de Cliente', `<select class="inp" id="d_tipoCliente" data-fd="tipoCliente">${opts(TIPOS_CLIENTE, d.tipoCliente, 'Todos')}</select>`, { cls: 'full', hint: 'Disponível para o vínculo Consultoria.' }) : ''}
      ${fld('d_modalidade', 'Modalidade', `<select class="inp" id="d_modalidade" data-fd="modalidade">${opts(Object.entries(MODALIDADES), d.modalidade, 'Todas')}</select>`, { cls: 'full' })}
      ${fld('d_categoriaId', 'Categoria', `<select class="inp" id="d_categoriaId" data-fd="categoriaId">${opts(DB.categorias.map(k => [k.id, k.nome]), d.categoriaId, 'Todas')}</select>`, { cls: 'full' })}
      ${fld('d_prof', 'Profissional / prestador', `<select class="inp" id="d_prof" data-fd="prof">${opcoesProf(d.prof)}</select>`, { cls: 'full' })}
      <p class="hint">Os filtros se somam ao período, à busca e ao status selecionados.</p>
    </div>
    <div class="drawer-f">
      <button class="btn btn-g" data-a="filtros-limpar">Limpar filtros adicionais</button>
      <button class="btn" data-a="filtros-fechar">Fechar</button>
      <button class="btn btn-p" data-a="filtros-aplicar">Aplicar filtros <span class="small" style="opacity:.8">(${prev})</span></button>
    </div>
  </aside>`;
}
function renderDrawer(focoId) {
  const old = $('#drawer'); if (!old) return;
  const y = $('.drawer-b')?.scrollTop || 0;
  const tmp = document.createElement('div'); tmp.innerHTML = drawerHTML();
  $('.drawer-ov').replaceWith(tmp.children[0]); $('#drawer').replaceWith(tmp.children[0]);
  $('.drawer-b').scrollTop = y; if (focoId) $('#' + focoId)?.focus();
}
function fecharMenus(exceto) {
  $$('.menu:not([hidden]), .per-pop:not([hidden])').forEach(m => { if (m !== exceto) { m.hidden = true; const b = $(`[aria-controls="${m.id}"]`); b && b.setAttribute('aria-expanded', 'false'); } });
  if (exceto !== 'pop') $$('.pop').forEach(p => p.remove());
  $$('.more[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
}

/* ===================== Planilhas (.xlsx) ===================== */
const xlsxOk = () => typeof window.XLSX !== 'undefined';
const serialData = s => (d2u(s) - Date.UTC(1899, 11, 30)) / 864e5;
const serialHora = hm => { const [h, m] = hm.split(':').map(Number); return (h * 60 + m) / 1440; };
function criarAba(colunas, linhas) {
  const X = XLSX.utils, ws = {};
  colunas.forEach((c, i) => ws[X.encode_cell({ r: 0, c: i })] = { t: 's', v: c.t });
  linhas.forEach((l, r) => l.forEach((v, i) => {
    if (v == null || v === '') return; const c = colunas[i]; let cell;
    if (c.tipo === 'data') cell = { t: 'n', v: serialData(v), z: 'dd/mm/yyyy' };
    else if (c.tipo === 'hora') cell = { t: 'n', v: serialHora(v), z: 'hh:mm' };
    else if (c.tipo === 'moeda') cell = { t: 'n', v: Number(v), z: '#,##0.00' };
    else if (c.tipo === 'num') cell = { t: 'n', v: Number(v) };
    else cell = { t: 's', v: String(v) };
    ws[X.encode_cell({ r: r + 1, c: i })] = cell;
  }));
  ws['!ref'] = X.encode_range({ s: { r: 0, c: 0 }, e: { r: Math.max(linhas.length, 1), c: colunas.length - 1 } });
  ws['!cols'] = colunas.map(c => ({ wch: c.w || 14 }));
  ws['!autofilter'] = { ref: X.encode_range({ s: { r: 0, c: 0 }, e: { r: Math.max(linhas.length, 1), c: colunas.length - 1 } }) };
  return ws;
}
async function baixarXlsx(nome, abas) {
  if (!xlsxOk()) { toast('Exportação indisponível: a biblioteca de planilhas não foi carregada nesta visualização.', 'err'); return; }
  const wb = XLSX.utils.book_new();
  abas.forEach(a => XLSX.utils.book_append_sheet(wb, a.ws, a.nome));
  const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  await entregarArquivo(nome, buf);
}
async function entregarArquivo(nome, buf) {
  let dl = null;
  try { if (window.claude && typeof window.claude.use === 'function') dl = await window.claude.use('downloads'); } catch (e) { dl = null; }
  if (dl) {
    try { await dl.save({ filename: nome, data: new Blob([buf]) }); toast(`Arquivo ${nome} gerado e enviado para download.`); }
    catch (e) { if (e && e.code === 'declined') toast('Download não confirmado.', 'warn'); else if (e && e.code === 'rate_limited') toast('Já existe um download aguardando confirmação.', 'warn'); else toast(`Download indisponível nesta visualização (${e && e.code || 'erro'}).`, 'err'); }
    return;
  }
  let emFrame = true; try { emFrame = window.self !== window.top; } catch (e) { }
  if (!emFrame) {
    const url = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    const a = document.createElement('a'); a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000); toast(`Arquivo ${nome} gerado.`); return;
  }
  toast('Download indisponível neste navegador. Tente pelo Chrome ou Edge.', 'err');
}
const SN = v => v === true ? 'Sim' : v === false ? 'Não' : '';
function linhaBaseExport(a) {
  const c = cli(a.clienteId), u = uni(a.unidadeId);
  return { c, u, cliente: c?.nome, unidade: u?.nome, acao: tipoA(a.tipoAcaoId)?.nome, categoria: cat(a.categoriaId)?.nome };
}
const contatosProfTxt = a => a.profissionais.map(prof).filter(Boolean).map(p => `${p.nome}: ${[p.telefone, p.email].filter(Boolean).join(' / ') || 'sem contato cadastrado'}`).join('; ');
function exportarProgramacao() {
  if (!pode('exp_programacao')) return toast('Sem permissão para exportar a programação.', 'err');
  const lista = filtrarAcoes(ui.f);
  if (!lista.length) return toast('Nenhuma ação no período e nos filtros atuais para exportar.', 'warn');
  const cols = [{ t: 'Cliente', w: 26 }, { t: 'Unidade', w: 22 }, { t: 'Data', tipo: 'data', w: 11 }, { t: 'Início', tipo: 'hora', w: 7 }, { t: 'Término', tipo: 'hora', w: 8 },
    { t: 'Ação', w: 28 }, { t: 'Tema', w: 34 }, { t: 'Modalidade', w: 11 }, { t: 'Profissionais/prestadores', w: 34 }, { t: 'Contatos dos profissionais', w: 44 }, { t: 'Endereço', w: 38 }, { t: 'Link do evento', w: 34 },
    { t: 'Contato no cliente', w: 20 }, { t: 'Telefone do cliente', w: 16 }, { t: 'E-mail do cliente', w: 30 }, { t: 'Gestor de Relacionamento', w: 22 }, { t: 'E-mail do gestor', w: 30 }, { t: 'Número do chamado', w: 16 }, { t: 'Status', w: 11 }];
  const linhas = lista.map(a => { const b = linhaBaseExport(a); return [b.cliente, b.unidade, a.data, a.inicio, a.fim, b.acao, a.tema, MODALIDADES[a.modalidade], profsTxt(a), contatosProfTxt(a),
    a.modalidade !== 'online' ? a.endereco : '', a.modalidade !== 'presencial' ? (a.link || 'Pendente') : '', a.contatoNome, a.contatoTel, a.contatoEmail, a.gestorNome, a.gestorEmail, a.chamado, STATUS[a.status] + (pendente(a) ? ' (atualização pendente)' : '')]; });
  baixarXlsx(`programacao_${ui.f.de || 'inicio'}_a_${ui.f.ate || 'fim'}.xlsx`, [{ nome: 'Programação', ws: criarAba(cols, linhas) }]);
}
function modalExportCompleta() {
  if (!pode('exp_completa')) return toast('Sem permissão para exportar a listagem.', 'err');
  const fin = pode('exp_financeiro');
  const st = ui.f.status ? [ui.f.status] : Object.keys(STATUS);
  abrirModal({
    titulo: 'Exportar listagem completa',
    corpo: `<p class="muted">Considera o período, a busca e os filtros atuais${ui.f.pend ? ' (somente ações que precisam de atualização)' : ''}, incluindo todas as páginas. O status é definido abaixo.</p>
      <div class="fld full"><span class="lbl">Status a incluir</span><div class="radios">${Object.entries(STATUS).map(([k, t]) => `<label><input type="checkbox" name="expSt" value="${k}" ${st.includes(k) ? 'checked' : ''}> ${t}</label>`).join('')}</div>
      <div class="err-msg" id="err_expSt"></div></div>
      <div id="expCount" class="small"></div>
      <div class="alert ${fin ? 'alert-info' : 'alert-warn'}">${fin ? 'Inclui valores cobrados, gastos da Mast e a aba “Despesas”, vinculada pelo código da ação.' : 'Seu acesso não inclui dados financeiros: valores e despesas não serão exportados.'}</div>`,
    rodape: `<button class="btn" data-a="modal-fechar">Cancelar</button><button class="btn btn-p" data-a="exp-completa-ok">${IC.baixar}Gerar arquivo .xlsx</button>`,
    onBind: m => { const upd = () => { const s = $$('input[name=expSt]:checked', m).map(i => i.value); $('#expCount', m).textContent = `${filtrarAcoes(ui.f, { semStatus: true, statusSet: s }).length} ações serão exportadas.`; }; m.addEventListener('change', upd); upd(); },
  });
}
function exportarCompleta() {
  const s = $$('input[name=expSt]:checked').map(i => i.value);
  if (!s.length) { const e = $('#err_expSt'); e.textContent = 'Selecione ao menos um status.'; e.classList.add('on'); return; }
  const lista = filtrarAcoes(ui.f, { semStatus: true, statusSet: s });
  if (!lista.length) return toast('Nenhuma ação corresponde aos filtros selecionados.', 'warn');
  const fin = pode('exp_financeiro');
  const cols = [['Código da ação', '', 12], ['Número do chamado', '', 16], ['Status', '', 11], ['Atualização pendente', '', 11], ['Cliente', '', 26], ['Unidade', '', 22], ['CNPJ da unidade', '', 19], ['Tipo de vínculo', '', 16], ['Especificação (Outros)', '', 20], ['Tipo de Cliente', '', 10],
    ['Data programada', 'data', 11], ['Início', 'hora', 7], ['Término', 'hora', 8], ['Categoria', '', 20], ['Ação', '', 28], ['Tema', '', 34], ['Modalidade', '', 11], ['Profissionais/prestadores', '', 34], ['Detalhamento', '', 34], ['Observações', '', 30],
    ['Endereço', '', 36], ['Link do evento', '', 32], ['Contato no cliente', '', 20], ['Telefone do cliente', '', 16], ['E-mail do cliente', '', 28], ['Gestor de Relacionamento', '', 22], ['E-mail do gestor', '', 28],
    ['Reunião prévia de alinhamento', '', 12], ['Tipo da reunião', '', 16], ['Data da reunião', 'data', 11], ['Reunião: com quem / detalhamento', '', 34], ['PPT validado (palestra)', '', 12], ['Detalhe da validação do PPT', '', 30],
    ['Reagendamentos', 'num', 9], ['Motivo do cancelamento', '', 30], ['Solicitante do cancelamento', '', 18], ['Data efetiva', 'data', 11], ['Participantes', 'num', 10], ['CSAT enviado ao RH', '', 10], ['CSAT disponibilizado aos espectadores', '', 12], ['Nota manual legada (0 a 10)', 'num', 9]];
  if (fin) cols.push(['Ação sem custo para o cliente', '', 12], ['Valor cobrado do cliente', 'moeda', 14], ['Houve gasto da Mast', '', 10], ['Gasto total da Mast', 'moeda', 14]);
  const linhas = lista.map(a => {
    const b = linhaBaseExport(a), r = a.realizacao || {};
    const l = [a.id, a.chamado, STATUS[a.status], pendente(a) ? 'Sim' : 'Não', b.cliente, b.unidade, b.u?.cnpj, a.vinculo, a.vinculoOutro, a.tipoCliente,
      a.data, a.inicio, a.fim, b.categoria, b.acao, a.tema, MODALIDADES[a.modalidade], profsTxt(a), a.detalhamento, a.observacoes,
      a.endereco, a.link, a.contatoNome, a.contatoTel, a.contatoEmail, a.gestorNome, a.gestorEmail,
      SN(a.reuniaoPrevia), TIPO_REUNIAO[a.reuniaoTipo] || '', a.reuniaoData || '', a.reuniaoDetalhe || '', SN(a.pptValidado), a.pptDetalhe || '',
      a.reagendamentos.length, a.cancelamento?.motivo, a.status === 'cancelada' ? (SOLIC_CANC[a.cancelamento?.solicitante] || 'Não classificado') : '', r.dataEfetiva, r.participantes, SN(r.csatRH), SN(r.csatEspectadores), r.nota];
    if (fin) l.push(a.realizacao ? (SN(r.semCustoCliente) || 'Não informado') : '', r.valorCobrado, a.realizacao ? (SN(r.houveGasto) || 'Não informado') : '', a.realizacao ? gastoTotal(r) : null);
    return l;
  });
  const abas = [{ nome: 'Ações', ws: criarAba(cols.map(([t, tipo, w]) => ({ t, tipo, w })), linhas) }];
  if (fin) {
    const dl = [];
    lista.forEach(a => (a.realizacao?.despesas || []).forEach(d => dl.push([a.id, a.chamado, cli(a.clienteId)?.nome, a.realizacao.dataEfetiva, TIPO_DESP[d.tipo], prof(d.profissionalId)?.nome || '', d.descricao, d.valor])));
    abas.push({ nome: 'Despesas', ws: criarAba([{ t: 'Código da ação', w: 12 }, { t: 'Número do chamado', w: 16 }, { t: 'Cliente', w: 26 }, { t: 'Data efetiva', tipo: 'data', w: 11 }, { t: 'Tipo', w: 18 }, { t: 'Profissional/prestador', w: 26 }, { t: 'Descrição', w: 40 }, { t: 'Valor', tipo: 'moeda', w: 12 }], dl) });
  }
  if (pode('pag_registrar')) {
    const pl = [];
    lista.forEach(a => externosAcao(a).forEach(p => { const g = pagDe(a, p.id); pl.push([a.id, a.chamado, cli(a.clienteId)?.nome, STATUS[a.status], a.realizacao?.dataEfetiva || '', p.nome, TIPO_PROF[p.tipo], g.forma ? FORMA_PAG[g.forma] : '', g.dataNF || '', g.chamado || '', g.dataAbertura || '', dataPagamento(a, g), pagCompleto(g) ? 'Registrada' : a.status === 'realizada' ? 'Pendente' : 'Após a realização']); }));
    abas.push({ nome: 'Pagamento prestadores', ws: criarAba([{ t: 'Código da ação', w: 12 }, { t: 'Número do chamado', w: 16 }, { t: 'Cliente', w: 26 }, { t: 'Status', w: 12 }, { t: 'Data efetiva', tipo: 'data', w: 11 }, { t: 'Prestador', w: 26 }, { t: 'Tipo', w: 20 }, { t: 'Forma de pagamento', w: 14 }, { t: 'Envio da NF', tipo: 'data', w: 11 }, { t: 'Chamado de pagamento', w: 16 }, { t: 'Abertura do chamado', tipo: 'data', w: 11 }, { t: 'Pagamento previsto', tipo: 'data', w: 12 }, { t: 'Situação', w: 16 }], pl) });
  }
  fecharModal();
  baixarXlsx(`acoes_de_saude_${ui.f.de || 'inicio'}_a_${ui.f.ate || 'fim'}.xlsx`, abas);
}
/* ---- src/4_acao.js ---- */
const SOLIC_CANC = { cliente: 'Cliente', mast: 'Mast', prestador: 'Profissional/prestador', outros: 'Outros' };
const MOTIVOS_CANC = ['Mudança de agenda', 'Baixa adesão prevista', 'Indisponibilidade de local ou estrutura', 'Questão orçamentária', 'Indisponibilidade do profissional/prestador', 'Outros'];
/* ===================== Ação: cadastro, edição e consulta ===================== */
const CAMPOS = {
  chamado: 'Número do chamado', clienteId: 'Cliente', unidadeId: 'Unidade', vinculo: 'Tipo de vínculo', vinculoOutro: 'Especificação do vínculo', tipoCliente: 'Tipo de Cliente',
  data: 'Data', inicio: 'Início', fim: 'Término', categoriaId: 'Categoria', tipoAcaoId: 'Ação', tema: 'Tema do evento', modalidade: 'Modalidade', profissionais: 'Profissionais/prestadores',
  detalhamento: 'Detalhamento', observacoes: 'Observações', endereco: 'Endereço', link: 'Link do evento', contatoNome: 'Nome do contato', contatoTel: 'Telefone do cliente',
  contatoEmail: 'E-mail do cliente', gestorNome: 'Responsável pelo relacionamento', gestorEmail: 'E-mail do responsável pelo relacionamento',
  reuniaoPrevia: 'Reunião prévia de alinhamento', reuniaoTipo: 'Tipo da reunião', reuniaoData: 'Data da reunião', reuniaoDetalhe: 'Reunião: com quem / detalhamento',
  pptValidado: 'Validação do material em PPT', pptDetalhe: 'Detalhamento da validação do PPT',
};
const ehPalestra = a => norm(cat(a.categoriaId)?.nome).includes('palestra') || norm(tipoA(a.tipoAcaoId)?.nome).includes('palestra');
const podeReagendarSt = st => st === 'agendada' || PRE_AGENDA.includes(st);
function novoRascunho() {
  return { id: null, chamado: '', clienteId: '', unidadeId: '', vinculo: '', vinculoOutro: '', tipoCliente: '', data: '', inicio: '', fim: '', categoriaId: '', tipoAcaoId: '', tema: '', modalidade: '',
    profissionais: [], detalhamento: '', observacoes: '', endereco: '', link: '', contatoNome: '', contatoTel: '', contatoEmail: '', gestorNome: '', gestorEmail: '',
    reuniaoPrevia: null, reuniaoTipo: '', reuniaoData: '', reuniaoDetalhe: '', pptValidado: null, pptDetalhe: '',
    status: 'agendada', cancelamento: null, reagendamentos: [], realizacao: null, pagamentos: [], historico: [] };
}
function paginaAcao(id) {
  let a, modo;
  if (!id) {
    if (!pode('acoes_cadastrar')) return semAcesso('Este usuário não pode cadastrar ações.');
    if (ui.draftKey !== 'novo') { ui.draft = novoRascunho(); ui.draftKey = 'novo'; }
    a = ui.draft; modo = 'novo';
  } else {
    const reg = byId(DB.acoes, id);
    if (!reg) return semAcesso('Ação não encontrada. Verifique o identificador ou se você tem acesso a ela.');
    if (ui.editando === id && pode('acoes_editar') && reg.status !== 'cancelada') {
      if (ui.draftKey !== id) { ui.draft = clone(reg); ui.draftKey = id; }
      a = ui.draft; modo = 'editar';
    } else { ui.editando = null; a = reg; modo = 'ver'; }
    if (ui.encerrando !== id) { ui.encerrando = null; }
    if (ui.pagEdit !== id) { ui.pagEdit = null; ui.pagDraft = null; }
  }
  const reg = id ? byId(DB.acoes, id) : null;
  const btns = [];
  if (modo === 'ver') {
    if (reg.status === 'agendada' && pode('acoes_realizar')) btns.push(`<button class="btn btn-p" data-a="enc-abrir">Registrar realização</button>`);
    if (reg.status === 'realizada' && pode('acoes_realizar')) btns.push(`<button class="btn" data-a="enc-abrir">Editar realização</button>`);
    if (reg.status !== 'cancelada' && pode('acoes_editar')) btns.push(`<button class="btn" data-a="editar">Editar</button>`);
    if (reg.status === 'precificacao' && pode('acoes_editar')) btns.push(`<button class="btn btn-p" data-a="mudar-status" data-v="aprovacao">Enviar para aprovação do cliente</button>`);
    if (reg.status === 'aprovacao' && pode('acoes_editar')) btns.push(`<button class="btn btn-p" data-a="mudar-status" data-v="agendada">Aprovada pelo cliente: agendar</button>`, `<button class="btn" data-a="mudar-status" data-v="precificacao">Voltar para precificação</button>`);
    if (podeReagendarSt(reg.status) && pode('acoes_reagendar')) btns.push(`<button class="btn" data-a="reagendar">Reagendar</button>`);
    if (podeReagendarSt(reg.status) && pode('acoes_cancelar')) btns.push(`<button class="btn btn-d" data-a="cancelar">Cancelar ação</button>`);
  }
  const titulo = modo === 'novo' ? 'Nova ação' : `Ação ${a.id}`;
  const sub = modo === 'novo' ? 'Preencha os blocos abaixo. Campos com * são obrigatórios.'
    : `${esc(cli(reg.clienteId)?.nome)} · ${esc(uni(reg.unidadeId)?.nome)} · Chamado ${esc(reg.chamado)}`;
  return `
  <div class="crumb"><button class="btn btn-g btn-sm" data-a="voltar">${IC.voltar}Voltar para ${ui.origem === 'pendencias' ? 'Pendências' : 'Ações de Saúde'}</button></div>
  <div class="page-head">
    <div><h1>${titulo} ${modo !== 'novo' ? badgeStatus(reg) : ''}</h1><p class="sub">${sub}</p></div>
    <div class="actions">${btns.join('')}</div>
  </div>
  ${modo !== 'novo' ? caixaPendencias(reg, modo) : ''}
  ${modo === 'ver' && reg.status === 'cancelada' ? `<div class="alert alert-err" style="margin-bottom:16px"><b>Ação cancelada</b> em ${fmtDataHora(reg.cancelamento.em)} por ${esc(reg.cancelamento.por)}. Solicitante: ${SOLIC_CANC[reg.cancelamento.solicitante] || 'Não classificado'}${reg.cancelamento.motivoCat ? ` · ${esc(reg.cancelamento.motivoCat)}` : ''}. ${reg.cancelamento.motivoCat ? 'Detalhamento' : 'Motivo'}: ${esc(reg.cancelamento.motivo)}</div>` : ''}
  ${modo === 'editar' ? `<div class="alert alert-info" style="margin-bottom:16px">Editando a ação. Data e horário só mudam por “Reagendar”, para manter o histórico.</div>` : ''}
  ${ui.encerrando === id && id ? `<div id="encBox"></div>` : ''}
  <form id="formAcao" class="panel" novalidate>
    <div id="formErr"></div>
    ${formAcaoCorpo(a, modo)}
    ${modo !== 'ver' ? `<div class="form-foot"><button type="button" class="btn" data-a="${modo === 'novo' ? 'voltar' : 'cancelar-edicao'}">${modo === 'novo' ? 'Descartar' : 'Cancelar edição'}</button><button type="submit" class="btn btn-p">${modo === 'novo' ? 'Salvar ação' : 'Salvar alterações'}</button></div>` : ''}
  </form>
  ${modo !== 'novo' && PRE_AGENDA.includes(reg.status) ? `<div class="alert alert-info" style="margin-top:16px">${STATUS_LONGO[reg.status]}: as pendências de preparação passam a ser verificadas quando a ação for agendada.</div>` : ''}
  ${modo !== 'novo' && reg.status === 'realizada' ? secaoRealizacao(reg) : ''}
  ${modo !== 'novo' ? secaoPagamento(reg) : ''}
  ${modo !== 'novo' ? secaoHistorico(reg) : ''}`;
}
posRender.nova = () => aplicarCondicionais();
posRender.acao = r => { aplicarCondicionais(); if (ui.encerrando === r.id) renderEnc(); if (ui.editando === r.id || ui.encerrando === r.id || ui.pagEdit === r.id) destacarPendentes(r.id); else if (ui.focoPend) ui.focoPend = null; };

function caixaPendencias(a, modo) {
  const ks = pendenciasAcao(a); if (!ks.length) return '';
  const resolv = ks.filter(podeResolver);
  return `<section class="pend-box" aria-label="Pendências desta ação"><div><h2>${ks.length} ${ks.length === 1 ? 'pendência' : 'pendências'} nesta ação</h2>
    <ul>${ks.map(k => `<li class="${k === 'realizacao' || (k === 'link' && linkUrgente(a)) ? 'crit' : ''}">${esc(textoPend(a, k))}${k === 'realizacao' ? ' — registre a realização, reagende ou cancele' : ''}</li>`).join('')}</ul></div>
    ${modo === 'ver' && resolv.length && !ui.encerrando && !ui.pagEdit ? `<button class="btn btn-p" data-a="completar" data-id="${a.id}">Completar dados</button>` : ''}</section>`;
}
function destacarPendentes(id) {
  const a = byId(DB.acoes, id); if (!a) return;
  const W = { endereco: 'w_f_endereco', link: 'w_f_link', profissional: 'w_f_profissionais', telefone: 'w_f_contatoTel', emailCliente: 'w_f_contatoEmail', emailGestor: 'w_f_gestorEmail', participantes: 'w_e_participantes' };
  pendenciasAcao(a).forEach(k => { const w = W[k] && $('#' + W[k]); if (w && !w.classList.contains('is-pend')) { w.classList.add('is-pend'); w.insertAdjacentHTML('beforeend', '<div class="pend-note">Pendente: informe para remover o aviso</div>'); } });
  if (ui.focoPend) {
    const alvo = $('#' + PEND_CAMPO[ui.focoPend]);
    if (alvo) { const f = alvo.matches('input,select,textarea') ? alvo : ($('input,select,textarea', alvo) || alvo); alvo.scrollIntoView({ block: 'center' }); f.focus({ preventScroll: true }); }
    ui.focoPend = null;
  }
}
function radiosK(k, ops, val, dis) {
  return `<div class="radios" id="f_${k}" role="radiogroup">${ops.map(([v, t]) => `<label><input type="radio" name="f_${k}" data-k="${k}" value="${v}" ${val === v ? 'checked' : ''} ${dis}> ${t}</label>`).join('')}</div>`;
}
function formAcaoCorpo(a, modo) {
  const dis = modo === 'ver' ? 'disabled' : '';
  const disData = modo === 'novo' ? '' : 'disabled';
  const c = cli(a.clienteId);
  const unidades = DB.unidades.filter(u => u.clienteId === a.clienteId);
  const categorias = DB.categorias.filter(k => k.ativo || k.id === a.categoriaId);
  const tipos = DB.tiposAcao.filter(t => t.categoriaId === a.categoriaId && (t.ativo || t.id === a.tipoAcaoId));
  let hintVinc = '';
  if (c) {
    const cad = `${c.vinculo}${c.vinculo === 'Outros' && c.vinculoOutro ? ' (' + c.vinculoOutro + ')' : ''}${c.tipoCliente ? ' · ' + c.tipoCliente : ''}`;
    const reg = `${a.vinculo}${a.tipoCliente ? ' · ' + a.tipoCliente : ''}`;
    hintVinc = modo === 'ver' && cad !== `${a.vinculo}${a.vinculo === 'Outros' && a.vinculoOutro ? ' (' + a.vinculoOutro + ')' : ''}${a.tipoCliente ? ' · ' + a.tipoCliente : ''}`
      ? `Registrado na ação: ${esc(reg)}. Cadastro atual do cliente: ${esc(cad)}.` : `Cadastro do cliente: ${esc(cad)}`;
  }
  const chips = a.profissionais.map(pid => { const p = prof(pid); return `<span class="chip">${esc(p?.nome || 'Removido')} <small>${TIPO_PROF_C[p?.tipo] || ''}</small>${modo !== 'ver' ? `<button type="button" data-a="prof-rem" data-id="${pid}" aria-label="Remover ${esc(p?.nome)}">×</button>` : ''}</span>`; }).join('') || (modo === 'ver' ? '<span class="muted">Nenhum</span>' : '');
  const profDisp = DB.profissionais.filter(p => p.ativo && !a.profissionais.includes(p.id));
  const profSel = modo !== 'ver' ? `<select class="inp" id="f_profAdd" style="max-width:340px;margin-top:6px"><option value="">Adicionar profissional ou prestador…</option>${['interno', 'externo', 'empresa'].map(t => `<optgroup label="${TIPO_PROF[t]}">${profDisp.filter(p => p.tipo === t).map(p => `<option value="${p.id}">${esc(p.nome)} — ${esc(p.especialidade)}</option>`).join('')}</optgroup>`).join('')}</select>` : '';
  const profContatos = a.profissionais.length ? `<ul class="prof-contatos" aria-label="Contatos dos profissionais (do cadastro)">${a.profissionais.map(pid => { const p = prof(pid); if (!p) return ''; return `<li><b>${esc(p.nome)}</b> <span class="tag">${TIPO_PROF_C[p.tipo]}</span><span>${p.telefone ? esc(p.telefone) : '<span class="muted">Telefone não cadastrado</span>'}</span><span>${p.email ? esc(p.email) : '<span class="muted">E-mail não cadastrado</span>'}</span></li>`; }).join('')}</ul>` : '';
  const exemplo = modo !== 'ver' ? '<div class="hint">Categorias, tipos de ação e profissionais são mantidos em Cadastros.</div>' : '';
  const radiosMod = `<div class="radios" id="f_modalidade" role="radiogroup">${Object.entries(MODALIDADES).map(([k, t]) => `<label><input type="radio" name="modalidade" data-k="modalidade" value="${k}" ${a.modalidade === k ? 'checked' : ''} ${dis}> ${t}</label>`).join('')}</div>`;
  const inp = (k, o = {}) => `<input class="inp" id="f_${k}" data-k="${k}" type="${o.type || 'text'}" value="${esc(a[k])}" ${o.dis ?? dis} ${o.attrs || ''}>`;
  return `${modo !== 'ver' ? `<div class="form-legend"><span><span class="req">*</span> Obrigatório para salvar</span><span><span class="later" style="margin-left:0">pode completar depois</span> enquanto vazio, gera aviso em Pendências</span></div>` : ''}
  <div class="sec"><div class="sec-h"><h2>Dados da ação</h2></div><div class="grid">
    ${fld('f_chamado', 'Número do chamado', inp('chamado', { attrs: 'maxlength="30" autocomplete="off"' }), { req: 1, cls: 'c3' })}
    ${fld('f_clienteId', 'Cliente', `<select class="inp" id="f_clienteId" data-k="clienteId" ${dis}>${opts(DB.clientes.slice().sort((x, y) => x.nome.localeCompare(y.nome)).map(x => [x.id, x.nome]), a.clienteId)}</select>`, { req: 1, cls: 'c6' })}
    ${fld('f_unidadeId', 'Unidade', `<select class="inp" id="f_unidadeId" data-k="unidadeId" ${dis || (!a.clienteId ? 'disabled' : '')}>${opts(unidades.map(u => [u.id, u.nome]), a.unidadeId, a.clienteId ? 'Selecione' : 'Escolha o cliente')}</select>`, { req: 1, cls: 'c3' })}
    ${fld('f_vinculo', 'Tipo de vínculo', `<select class="inp" id="f_vinculo" data-k="vinculo" ${dis}>${opts(VINCULOS, a.vinculo)}</select>`, { req: 1, cls: 'c3', hint: hintVinc })}
    ${fld('f_vinculoOutro', 'Especificação do vínculo', inp('vinculoOutro', { attrs: 'maxlength="60"' }), { req: 1, cls: 'c3', hidden: a.vinculo !== 'Outros' })}
    ${fld('f_tipoCliente', 'Tipo de Cliente', `<select class="inp" id="f_tipoCliente" data-k="tipoCliente" ${dis}>${opts(TIPOS_CLIENTE, a.tipoCliente)}</select>`, { req: 1, cls: 'c3', hidden: a.vinculo !== 'Consultoria', hint: 'Obrigatório para Consultoria.' })}
    ${modo === 'novo' ? fld('f_status', 'Situação', `<select class="inp" id="f_status" data-k="status">${opts(['precificacao', 'aprovacao', 'agendada'].map(k => [k, STATUS_LONGO[k]]), a.status, null)}</select>`, { req: 1, cls: 'c3', hint: 'Agendada ativa as pendências de preparação.' }) : ''}
    <div class="full sub-h">Responsável pelo relacionamento da conta</div>
    ${fld('f_gestorNome', 'Nome do responsável pelo relacionamento', inp('gestorNome', { attrs: 'maxlength="80"' }), { cls: 'c6', hint: modo !== 'ver' ? 'Carregado da unidade do cliente.' : '' })}
    ${fld('f_gestorEmail', 'E-mail do responsável pelo relacionamento', inp('gestorEmail', { type: 'email', attrs: 'maxlength="120"' }), { cls: 'c6', later: modo !== 'ver' })}
  </div></div>
  <div class="sec"><div class="sec-h"><h2>Preparação e execução</h2></div><div class="grid">
    ${fld('f_data', 'Data', inp('data', { type: 'date', dis: dis || disData }), { req: 1, cls: 'c3', hint: modo === 'editar' ? 'Altere pelo botão Reagendar.' : '' })}
    ${fld('f_inicio', 'Início', inp('inicio', { type: 'time', dis: dis || disData }), { req: 1, cls: 'c2' })}
    ${fld('f_fim', 'Término', inp('fim', { type: 'time', dis: dis || disData }), { req: 1, cls: 'c2' })}
    <div class="fld" style="grid-column:span 5" id="w_f_modalidade_"><span class="lbl">Modalidade <span class="req">*</span></span>${radiosMod}<div class="err-msg" id="err_f_modalidade"></div></div>
    ${fld('f_categoriaId', 'Categoria', `<select class="inp" id="f_categoriaId" data-k="categoriaId" ${dis}>${opts(categorias.map(k => [k.id, k.nome]), a.categoriaId)}</select>`, { req: 1 })}
    ${fld('f_tipoAcaoId', 'Ação', `<select class="inp" id="f_tipoAcaoId" data-k="tipoAcaoId" ${dis || (!a.categoriaId ? 'disabled' : '')}>${opts(tipos.map(t => [t.id, t.nome]), a.tipoAcaoId, a.categoriaId ? 'Selecione' : 'Escolha a categoria')}</select>`, { req: 1 })}
    ${fld('f_tema', 'Tema do evento', inp('tema', { attrs: 'maxlength="120"' }))}
    <div class="fld full" id="w_f_profissionais"><span class="lbl">Profissionais / prestadores${modo !== 'ver' ? ' <span class="later">pode completar depois</span>' : ''}</span><div class="chips" id="f_profissionais">${chips}</div>${profContatos}${profSel}${exemplo}<div class="err-msg" id="err_f_profissionais"></div></div>
    ${fld('f_detalhamento', 'Detalhamento', `<textarea class="inp" id="f_detalhamento" data-k="detalhamento" ${dis} maxlength="1000">${esc(a.detalhamento)}</textarea>`, { cls: 'c6' })}
    ${fld('f_observacoes', 'Observações', `<textarea class="inp" id="f_observacoes" data-k="observacoes" ${dis} maxlength="1000">${esc(a.observacoes)}</textarea>`, { cls: 'c6' })}
    <div class="full sub-h">Controle de preparação <span class="hint">para mensuração posterior; não gera pendência</span></div>
    <div class="fld c3" id="w_f_reuniaoPrevia"><span class="lbl">Houve reunião prévia de alinhamento?</span>${radiosK('reuniaoPrevia', [['sim', 'Sim'], ['nao', 'Não']], a.reuniaoPrevia === true ? 'sim' : a.reuniaoPrevia === false ? 'nao' : '', dis)}</div>
    <div class="fld c6" id="w_f_reuniaoTipo" ${a.reuniaoPrevia === true ? '' : 'hidden'}><span class="lbl">Tipo da reunião <span class="req">*</span></span>${radiosK('reuniaoTipo', Object.entries(TIPO_REUNIAO), a.reuniaoTipo, dis)}<div class="err-msg" id="err_f_reuniaoTipo"></div></div>
    ${fld('f_reuniaoData', 'Data da reunião', inp('reuniaoData', { type: 'date' }), { cls: 'c3', hidden: a.reuniaoPrevia !== true })}
    ${fld('f_reuniaoDetalhe', 'Com quem / detalhamento', `<textarea class="inp" id="f_reuniaoDetalhe" data-k="reuniaoDetalhe" ${dis} maxlength="600">${esc(a.reuniaoDetalhe || '')}</textarea>`, { cls: 'full', hidden: a.reuniaoPrevia !== true })}
    <div class="fld c3" id="w_f_pptValidado" ${ehPalestra(a) ? '' : 'hidden'}><span class="lbl">Palestra: houve validação do material em PPT?</span>${radiosK('pptValidado', [['sim', 'Sim'], ['nao', 'Não']], a.pptValidado === true ? 'sim' : a.pptValidado === false ? 'nao' : '', dis)}</div>
    ${fld('f_pptDetalhe', 'Detalhar a validação do PPT', `<textarea class="inp" id="f_pptDetalhe" data-k="pptDetalhe" ${dis} maxlength="600">${esc(a.pptDetalhe || '')}</textarea>`, { cls: 'c8', hidden: !ehPalestra(a) })}
  </div></div>
  <div class="sec"><div class="sec-h"><h2>Local e contatos</h2>${modo !== 'ver' ? '<span class="hint">Carregados da unidade; ajustes aqui não alteram o cadastro.</span>' : ''}</div><div class="grid">
    ${fld('f_endereco', 'Endereço', inp('endereco', { attrs: 'maxlength="200"' }), { later: modo !== 'ver', cls: 'c6', hidden: !['presencial', 'hibrida'].includes(a.modalidade) })}
    ${fld('f_link', 'Link do evento', inp('link', { type: 'url', attrs: 'maxlength="300" placeholder="https://"' }), { later: modo !== 'ver', cls: 'c6', hidden: !['online', 'hibrida'].includes(a.modalidade), })}
    <div class="full" id="w_linkPend" hidden data-x ${['online', 'hibrida'].includes(a.modalidade) && !a.link && a.status === 'agendada' ? '' : 'hidden'}><div class="alert alert-warn">Link do evento pendente. Informe-o antes da data da ação.</div></div>
    <div class="full" id="w_semMod" ${a.modalidade ? 'hidden' : ''}><div class="hint">Escolha a modalidade para exibir endereço e/ou link.</div></div>
    ${fld('f_contatoNome', 'Nome do contato no cliente', inp('contatoNome', { attrs: 'maxlength="80"' }))}
    ${fld('f_contatoTel', 'Telefone do cliente', inp('contatoTel', { type: 'tel', attrs: 'maxlength="20"' }), { later: modo !== 'ver' })}
    ${fld('f_contatoEmail', 'E-mail do cliente', inp('contatoEmail', { type: 'email', attrs: 'maxlength="120"' }), { later: modo !== 'ver' })}
  </div></div>`;
}
function aplicarCondicionais() {
  const a = ui.draft && (ui.draftKey === 'novo' || ui.editando === ui.draftKey) ? ui.draft : null;
  if (!a || !$('#formAcao')) return;
  const show = (sel, v) => { const e = $(sel); if (e) e.hidden = !v; };
  show('#w_f_tipoCliente', a.vinculo === 'Consultoria');
  show('#w_f_vinculoOutro', a.vinculo === 'Outros');
  show('#w_f_endereco', ['presencial', 'hibrida'].includes(a.modalidade));
  show('#w_f_link', ['online', 'hibrida'].includes(a.modalidade));
  show('#w_linkPend', false);
  show('#w_semMod', !a.modalidade);
  ['w_f_reuniaoTipo', 'w_f_reuniaoData', 'w_f_reuniaoDetalhe'].forEach(w => show('#' + w, a.reuniaoPrevia === true));
  show('#w_f_pptValidado', ehPalestra(a)); show('#w_f_pptDetalhe', ehPalestra(a));
}
function validarAcao(a) {
  const e = {}; const R = (k, m) => { if (!String(a[k] ?? '').trim()) e['f_' + k] = m; };
  R('chamado', 'Informe o número do chamado.'); R('clienteId', 'Selecione o cliente.'); R('unidadeId', 'Selecione a unidade do cliente.'); R('vinculo', 'Selecione o tipo de vínculo.');
  if (a.vinculo === 'Outros') R('vinculoOutro', 'Especifique o vínculo quando a opção for “Outros”.');
  if (a.vinculo === 'Consultoria' && !TIPOS_CLIENTE.includes(a.tipoCliente)) e.f_tipoCliente = 'Para Consultoria, informe Ouro, Prata ou Bronze.';
  R('data', 'Informe a data.'); R('inicio', 'Informe o horário de início.'); R('fim', 'Informe o horário de término.');
  if (a.inicio && a.fim && a.fim <= a.inicio) e.f_fim = 'O término deve ser posterior ao início.';
  R('categoriaId', 'Selecione a categoria.'); R('tipoAcaoId', 'Selecione a ação.');
  if (!a.modalidade) e.f_modalidade = 'Selecione a modalidade.';
  if (a.link && !/^https?:\/\/\S+\.\S+/.test(a.link.trim())) e.f_link = 'Informe um link completo, começando com https://';
  if (a.contatoEmail && !emailOk(a.contatoEmail.trim())) e.f_contatoEmail = 'E-mail do cliente inválido.';
  if (a.gestorEmail && !emailOk(a.gestorEmail.trim())) e.f_gestorEmail = 'E-mail do responsável inválido.';
  if (a.reuniaoPrevia === true && !a.reuniaoTipo) e.f_reuniaoTipo = 'Informe o tipo da reunião.';
  return e;
}
function salvarAcao() {
  const a = ui.draft; if (!a) return;
  Object.keys(CAMPOS).forEach(k => { if (typeof a[k] === 'string') a[k] = a[k].trim(); });
  if (a.vinculo !== 'Consultoria') a.tipoCliente = '';
  if (a.vinculo !== 'Outros') a.vinculoOutro = '';
  if (a.modalidade === 'online') a.endereco = '';
  if (a.modalidade === 'presencial') a.link = '';
  if (a.reuniaoPrevia !== true) { a.reuniaoTipo = ''; a.reuniaoData = ''; a.reuniaoDetalhe = ''; }
  if (!ehPalestra(a)) { a.pptValidado = null; a.pptDetalhe = ''; }
  const e = validarAcao(a);
  const n = mostrarErros(e, $('#formAcao'));
  $('#formErr').innerHTML = n ? `<div class="alert alert-err" style="margin:16px 20px 0">Revise ${n === 1 ? '1 campo destacado' : n + ' campos destacados'} antes de salvar.</div>` : '';
  if (n) return;
  const quem = usr().nome, em = new Date().toISOString();
  if (ui.draftKey === 'novo') {
    DB.seqAcao++; a.id = 'AS-' + String(DB.seqAcao).padStart(4, '0');
    a.historico = [{ em, por: quem, tipo: 'Cadastro', texto: a.status === 'agendada' ? 'Ação cadastrada.' : `Ação cadastrada como “${STATUS_LONGO[a.status]}”.` }];
    DB.acoes.push(a); salvar();
    ui.draft = null; ui.draftKey = null;
    toast(`Ação ${a.id} cadastrada.`); ir('acao-' + a.id);
  } else {
    const i = DB.acoes.findIndex(x => x.id === a.id), old = DB.acoes[i];
    const nz = v => v === undefined || v === '' ? null : v;
    const mud = Object.keys(CAMPOS).filter(k => JSON.stringify(nz(old[k])) !== JSON.stringify(nz(a[k]))).map(k => CAMPOS[k]);
    if (!mud.length) { toast('Nenhuma alteração para salvar.', 'warn'); ui.editando = null; ui.draft = null; ui.draftKey = null; render(); return; }
    a.historico = old.historico.concat([{ em, por: quem, tipo: 'Edição', texto: 'Campos alterados: ' + mud.join(', ') + '.' }]);
    DB.acoes[i] = a; salvar();
    ui.editando = null; ui.draft = null; ui.draftKey = null;
    if (!retornoAposSalvar(a.id)) { toast('Alterações salvas.'); render(); }
  }
}
function aoMudarCampoAcao(k, v, el) {
  const a = ui.draft; if (!a) return;
  if (k === 'modalidade') { a.modalidade = v; aplicarCondicionais(); return; }
  if (k === 'reuniaoPrevia' || k === 'pptValidado') { a[k] = v === 'sim'; aplicarCondicionais(); return; }
  a[k] = v;
  if (k === 'clienteId') {
    const c = cli(v); a.unidadeId = '';
    if (c) { a.vinculo = c.vinculo; a.vinculoOutro = c.vinculoOutro || ''; a.tipoCliente = c.tipoCliente || ''; const us = DB.unidades.filter(u => u.clienteId === v); if (us.length === 1) carregarUnidade(a, us[0].id); }
    else { a.vinculo = ''; a.vinculoOutro = ''; a.tipoCliente = ''; }
    render(); $('#f_clienteId')?.focus(); return;
  }
  if (k === 'unidadeId') { carregarUnidade(a, v); render(); $('#f_unidadeId')?.focus(); if (v) toast('Endereço e contatos carregados da unidade. Ajustes nesta ação não alteram o cadastro.'); return; }
  if (k === 'categoriaId') { a.tipoAcaoId = ''; render(); $('#f_categoriaId')?.focus(); return; }
  if (k === 'tipoAcaoId') { aplicarCondicionais(); return; }
  if (k === 'vinculo') {
    if (v !== 'Consultoria') { a.tipoCliente = ''; const s = $('#f_tipoCliente'); if (s) s.value = ''; }
    if (v !== 'Outros') { a.vinculoOutro = ''; const s = $('#f_vinculoOutro'); if (s) s.value = ''; }
    if (v === 'Consultoria' && !a.tipoCliente && cli(a.clienteId)?.tipoCliente) { a.tipoCliente = cli(a.clienteId).tipoCliente; $('#f_tipoCliente').value = a.tipoCliente; }
  }
  aplicarCondicionais();
}
function carregarUnidade(a, uid) {
  const u = uni(uid); a.unidadeId = uid || '';
  if (!u) return;
  ['endereco', 'contatoNome', 'contatoTel', 'contatoEmail', 'gestorNome', 'gestorEmail'].forEach(k => a[k] = u[k] || '');
}

/* ----- Realização (consulta) e histórico ----- */
function secaoRealizacao(a) {
  const r = a.realizacao; if (!r) return '';
  const fin = pode('valores_ver');
  const naoInf = '<span class="muted">Não informado</span>';
  const desp = fin && r.houveGasto && r.despesas.length ? `<div class="tbl-wrap" style="margin-top:14px"><table class="tbl"><thead><tr><th>Tipo</th><th>Profissional / prestador</th><th>Descrição</th><th class="num">Valor</th></tr></thead><tbody>
    ${r.despesas.map(d => `<tr><td>${TIPO_DESP[d.tipo]}</td><td>${esc(prof(d.profissionalId)?.nome || '—')}</td><td>${esc(d.descricao)}</td><td class="num">${fmtMoeda(d.valor)}</td></tr>`).join('')}
    <tr><td colspan="3"><b>Gasto total da Mast</b></td><td class="num"><b>${fmtMoeda(gastoTotal(r))}</b></td></tr></tbody></table></div>` : '';
  return `<section class="panel" style="margin-top:16px"><div class="sec"><div class="sec-h"><h2>Encerramento e avaliação</h2></div>
    <dl class="kv">
      <div><dt>Data efetiva</dt><dd>${fmtData(r.dataEfetiva)}</dd></div>
      <div><dt>Participantes</dt><dd class="tab-nums">${r.participantes == null ? naoInf : fmtNum(r.participantes)}</dd></div>
      <div><dt>CSAT enviado ao RH</dt><dd>${SN(r.csatRH)}</dd></div>
      <div><dt>CSAT disponibilizado aos espectadores</dt><dd>${SN(r.csatEspectadores)}</dd></div>
      ${r.nota != null ? `<div><dt>Nota manual legada — escala 0 a 10</dt><dd>${String(r.nota).replace('.', ',')} <span class="hint">(não entra no CSAT)</span></dd></div>` : ''}
      ${fin ? `<div><dt>Ação sem custo para o cliente</dt><dd>${SN(r.semCustoCliente) || naoInf}</dd></div>
      <div><dt>Valor cobrado do cliente</dt><dd class="tab-nums">${r.valorCobrado != null ? fmtMoeda(r.valorCobrado) : naoInf}</dd></div>
      <div><dt>Houve gasto da Mast</dt><dd>${r.houveGasto == null ? naoInf : SN(r.houveGasto) + (r.houveGasto ? ' · ' + fmtMoeda(gastoTotal(r)) : '')}</dd></div>` : ''}
    </dl>${blocoCsatAcao(a, 'ver')}${desp}
    ${!fin ? '<p class="hint" style="margin-top:12px">Valores financeiros não fazem parte do seu acesso.</p>' : ''}
  </div></section>`;
}
function secaoHistorico(a) {
  const h = a.historico.slice().sort((x, y) => y.em.localeCompare(x.em));
  return `<section class="panel" style="margin-top:16px"><div class="sec"><div class="sec-h"><h2>Histórico</h2><span class="hint">${a.reagendamentos.length ? a.reagendamentos.length + ' reagendamento(s)' : ''}</span></div>
    <ul class="hist">${h.map(x => `<li><time>${fmtDataHora(x.em)}</time><div><b>${esc(x.tipo)}</b> · ${esc(x.por)}<div class="muted">${esc(x.texto)}</div></div></li>`).join('')}</ul></div></section>`;
}

/* ----- Reagendar e cancelar ----- */
function modalReagendar(a) {
  abrirModal({
    titulo: `Reagendar ${a.id}`,
    corpo: `<p class="muted">Data atual: ${fmtDataDia(a.data)}, ${a.inicio}–${a.fim}. O registro é mantido e a data anterior fica no histórico.</p>
      <div class="grid">${fld('r_data', 'Nova data', `<input type="date" class="inp" id="r_data" min="${hojeSP()}" value="${a.data >= hojeSP() ? a.data : ''}">`, { req: 1, cls: 'c6' })}
      ${fld('r_inicio', 'Início', `<input type="time" class="inp" id="r_inicio" value="${a.inicio}">`, { req: 1, cls: 'c3' })}
      ${fld('r_fim', 'Término', `<input type="time" class="inp" id="r_fim" value="${a.fim}">`, { req: 1, cls: 'c3' })}
      ${fld('r_motivo', 'Motivo do reagendamento', `<textarea class="inp" id="r_motivo" maxlength="300"></textarea>`, { req: 1, cls: 'full' })}</div>`,
    rodape: `<button class="btn" data-a="modal-fechar">Voltar</button><button class="btn btn-p" data-a="reagendar-ok">Confirmar reagendamento</button>`,
  });
}
function confirmarReagendar() {
  const a = byId(DB.acoes, rotaAtual().id); if (!a || !podeReagendarSt(a.status)) return fecharModal();
  const d = $('#r_data').value, i = $('#r_inicio').value, f = $('#r_fim').value, m = $('#r_motivo').value.trim(), e = {};
  if (!d) e.r_data = 'Informe a nova data.'; else if (d < hojeSP()) e.r_data = 'A nova data não pode estar no passado.';
  if (!i) e.r_inicio = 'Informe o início.'; if (!f) e.r_fim = 'Informe o término.'; else if (i && f <= i) e.r_fim = 'Término deve ser após o início.';
  if (m.length < 5) e.r_motivo = 'Descreva o motivo (mínimo de 5 caracteres).';
  if (!Object.keys(e).length && d === a.data && i === a.inicio && f === a.fim) e.r_data = 'Informe data ou horário diferente do atual.';
  if (mostrarErros(e, $('#modalRoot'))) return;
  const em = new Date().toISOString(), de = { data: a.data, inicio: a.inicio, fim: a.fim };
  a.reagendamentos.push({ de, para: { data: d, inicio: i, fim: f }, motivo: m, em, por: usr().nome });
  a.historico.push({ em, por: usr().nome, tipo: 'Reagendamento', texto: `De ${fmtData(de.data)} ${de.inicio}–${de.fim} para ${fmtData(d)} ${i}–${f}. Motivo: ${m}` });
  a.data = d; a.inicio = i; a.fim = f; salvar(); fecharModal(); toast('Ação reagendada. O registro foi mantido e o histórico atualizado.'); render();
}
function modalCancelar(a) {
  abrirModal({
    titulo: `Cancelar ${a.id}`,
    corpo: `<p class="muted">${esc(cli(a.clienteId)?.nome)} · ${fmtDataDia(a.data)}, ${a.inicio}. A ação continuará disponível para consulta com status Cancelada.</p>
      <div class="grid">${fld('c_solic', 'Solicitante', `<select class="inp" id="c_solic">${opts(Object.entries(SOLIC_CANC), '')}</select>`, { req: 1, cls: 'c6' })}
      ${fld('c_cat', 'Motivo', `<select class="inp" id="c_cat">${opts(MOTIVOS_CANC, '')}</select>`, { req: 1, cls: 'c6' })}
      ${fld('c_motivo', 'Detalhamento', `<textarea class="inp" id="c_motivo" maxlength="300"></textarea>`, { req: 1, cls: 'full' })}</div>
      <p class="hint" style="margin-top:8px">Reagendamento não é cancelamento: para mudar a data, use “Reagendar”.</p>`,
    rodape: `<button class="btn" data-a="modal-fechar">Voltar</button><button class="btn btn-d" data-a="cancelar-ok">Confirmar cancelamento</button>`,
  });
}
function confirmarCancelar() {
  const a = byId(DB.acoes, rotaAtual().id); if (!a || !podeReagendarSt(a.status)) return fecharModal();
  const m = $('#c_motivo').value.trim(), so = $('#c_solic').value, ca = $('#c_cat').value, e = {};
  if (!so) e.c_solic = 'Selecione quem solicitou.'; if (!ca) e.c_cat = 'Selecione o motivo.'; if (m.length < 5) e.c_motivo = 'Detalhe (mínimo de 5 caracteres).';
  if (mostrarErros(e, $('#modalRoot'))) return;
  const em = new Date().toISOString();
  a.cancelamento = { motivo: m, motivoCat: ca, solicitante: so, statusAnterior: a.status, dataPrevista: a.data, em, por: usr().nome }; a.status = 'cancelada';
  a.historico.push({ em, por: usr().nome, tipo: 'Cancelamento', texto: `Solicitante: ${SOLIC_CANC[so]}. Motivo: ${ca}. Detalhamento: ${m}. Situação anterior: ${STATUS_LONGO[a.cancelamento.statusAnterior]}; data prevista ${fmtData(a.data)}.` });
  salvar(); fecharModal(); toast('Ação cancelada.'); render();
}

/* ----- Encerramento (registrar realização) ----- */
function encInicial(a) {
  const r = a.realizacao;
  if (r) return { ...clone(r), participantes: r.participantes == null ? '' : String(r.participantes), nota: r.nota == null ? '' : String(r.nota).replace('.', ','), valorCobrado: r.valorCobrado == null ? '' : valorTxt(r.valorCobrado), despesas: r.despesas.map(d => ({ ...d, valor: valorTxt(d.valor) })) };
  const h = hojeSP();
  return { dataEfetiva: a.data <= h ? a.data : '', participantes: '', semCustoCliente: null, valorCobrado: '', houveGasto: null, despesas: [], csatRH: null, csatEspectadores: null, nota: '' };
}
function renderEnc() {
  const box = $('#encBox'); if (!box) return;
  const a = byId(DB.acoes, ui.encerrando), e = ui.enc, fin = pode('valores_editar');
  const total = e.despesas.reduce((s, d) => s + (isNaN(parseValor(d.valor)) ? 0 : parseValor(d.valor)), 0);
  const despHTML = e.despesas.map((d, i) => `<div class="desp-row">
      <div class="fld"><label for="d_${i}_tipo" class="small">Tipo</label><select class="inp" id="d_${i}_tipo" data-dk="tipo" data-i="${i}">${opts(Object.entries(TIPO_DESP), d.tipo)}</select><div class="err-msg" id="err_d_${i}_tipo"></div></div>
      <div class="fld"><label for="d_${i}_prof" class="small">Profissional / prestador</label><select class="inp" id="d_${i}_prof" data-dk="profissionalId" data-i="${i}">${opcoesProf(d.profissionalId, 'Não se aplica')}</select></div>
      <div class="fld dr-desc"><label for="d_${i}_desc" class="small">Descrição</label><input class="inp" id="d_${i}_desc" data-dk="descricao" data-i="${i}" value="${esc(d.descricao)}" maxlength="150"><div class="err-msg" id="err_d_${i}_desc"></div></div>
      <div class="fld"><label for="d_${i}_valor" class="small">Valor (R$)</label><input class="inp num" id="d_${i}_valor" data-dk="valor" data-i="${i}" value="${esc(d.valor)}" inputmode="decimal" placeholder="0,00"><div class="err-msg" id="err_d_${i}_valor"></div></div>
      <div class="fld"><span class="lbl small">&nbsp;</span><button type="button" class="btn btn-sm btn-g" data-a="desp-rem" data-i="${i}" aria-label="Remover despesa ${i + 1}" title="Remover">×</button></div>
    </div>`).join('');
  box.innerHTML = `<form class="step-box" id="formEnc" novalidate>
    <div class="step-h"><h2>${a.realizacao ? 'Editar realização' : 'Registrar realização'}</h2><p class="small muted">Campos com * são obrigatórios. As notas de satisfação vêm da pesquisa importada do Mast Digital: veja e vincule as notas desta ação no quadro “Notas de CSAT” abaixo. Elas não são exigidas aqui.</p></div>
    <div id="encErr"></div>
    <div class="sec"><div class="grid">
      ${fld('e_dataEfetiva', 'Data efetiva da realização', `<input type="date" class="inp" id="e_dataEfetiva" data-ek="dataEfetiva" max="${hojeSP()}" value="${e.dataEfetiva}">`, { req: 1, cls: 'c3' })}
      ${fld('e_participantes', 'Número de participantes', `<input type="number" class="inp num" id="e_participantes" data-ek="participantes" min="0" step="1" value="${esc(e.participantes)}">`, { later: true, cls: 'c3', hint: 'Zero é aceito. Em branco, gera aviso em Pendências.' })}
      <div class="fld c3"><span class="lbl">CSAT enviado ao RH? <span class="req">*</span></span>${radiosSN('e_csatRH', e.csatRH)}<div class="err-msg" id="err_e_csatRH"></div></div>
      <div class="fld c3"><span class="lbl">CSAT disponibilizado aos espectadores? <span class="req">*</span></span>${radiosSN('e_csatEspectadores', e.csatEspectadores)}<div class="err-msg" id="err_e_csatEspectadores"></div></div>
      ${String(e.nota ?? '') !== '' ? `<div class="fld c3"><span class="lbl">Nota manual legada — escala 0 a 10</span><div class="legado">${esc(e.nota)}</div><div class="hint">Valor antigo preservado. A satisfação oficial vem das avaliações importadas.</div></div>` : ''}
    </div>${blocoCsatAcao(a, 'enc')}</div>
    ${fin ? `<div class="sec"><div class="sec-h"><h2>Valores</h2></div><div class="grid">
      <div class="fld c3"><span class="lbl">Ação sem custo para o cliente? <span class="req">*</span></span>${radiosSN('e_semCustoCliente', e.semCustoCliente)}<div class="err-msg" id="err_e_semCustoCliente"></div></div>
      ${fld('e_valorCobrado', 'Valor cobrado do cliente (R$)', `<input class="inp num" id="e_valorCobrado" data-ek="valorCobrado" inputmode="decimal" placeholder="0,00" value="${esc(e.valorCobrado)}">`, { req: 1, cls: 'c3', hidden: e.semCustoCliente !== false })}
      <div class="fld c3"><span class="lbl">Houve gasto da Mast? <span class="req">*</span></span>${radiosSN('e_houveGasto', e.houveGasto)}<div class="err-msg" id="err_e_houveGasto"></div></div>
      <div class="full" ${e.houveGasto === true ? '' : 'hidden'} id="w_e_despesas">
        <div class="lbl" style="font-size:12.5px;font-weight:600;margin-bottom:8px">Despesas da Mast</div>
        ${despHTML || '<p class="hint" style="margin-bottom:8px">Nenhuma despesa incluída.</p>'}
        <div class="err-msg" id="err_e_despesas"></div>
        <div class="desp-total"><button type="button" class="btn btn-sm" data-a="desp-add" style="margin-right:auto">${IC.mais}Adicionar despesa</button><span>Gasto total</span><span class="tab-nums" id="despTotal">${fmtMoeda(total)}</span></div>
      </div>
    </div></div>` : `<div class="sec"><div class="alert alert-info">Valores financeiros não fazem parte do seu acesso. Eles poderão ser preenchidos por um usuário autorizado${a.realizacao && a.realizacao.valorCobrado != null ? ' e os já informados serão mantidos' : ''}.</div></div>`}
    <div class="form-foot"><button type="button" class="btn" data-a="enc-fechar">Cancelar</button><button type="submit" class="btn btn-p">${a.realizacao ? 'Salvar realização' : 'Concluir e marcar como Realizada'}</button></div>
  </form>`;
}
function totalDespesas() { const t = ui.enc.despesas.reduce((s, d) => s + (isNaN(parseValor(d.valor)) ? 0 : parseValor(d.valor)), 0); const el = $('#despTotal'); if (el) el.textContent = fmtMoeda(t); }
function salvarEnc() {
  const a = byId(DB.acoes, ui.encerrando), e = ui.enc, fin = pode('valores_editar'), er = {};
  if (!e.dataEfetiva) er.e_dataEfetiva = 'Informe a data efetiva.'; else if (e.dataEfetiva > hojeSP()) er.e_dataEfetiva = 'A data efetiva não pode estar no futuro.';
  const p = String(e.participantes).trim();
  if (p !== '' && !/^\d+$/.test(p)) er.e_participantes = 'Use um número inteiro igual ou maior que zero, ou deixe em branco.';
  if (e.csatRH == null) er.e_csatRH = 'Responda Sim ou Não.';
  if (e.csatEspectadores == null) er.e_csatEspectadores = 'Responda Sim ou Não.';
  const nota = a.realizacao && a.realizacao.nota != null ? a.realizacao.nota : null; // nota manual legada: preservada, não editável
  let valor = null;
  if (fin) {
    if (e.semCustoCliente == null) er.e_semCustoCliente = 'Responda Sim ou Não.';
    if (e.semCustoCliente === false) { valor = parseValor(e.valorCobrado); if (String(e.valorCobrado).trim() === '') er.e_valorCobrado = 'Informe o valor cobrado.'; else if (isNaN(valor) || valor <= 0) er.e_valorCobrado = 'Informe um valor maior que zero (ex.: 1.500,00).'; }
    if (e.semCustoCliente === true) valor = 0;
    if (e.houveGasto == null) er.e_houveGasto = 'Responda Sim ou Não.';
    if (e.houveGasto === true) {
      if (!e.despesas.length) er.e_despesas = 'Inclua ao menos uma despesa ou responda “Não”.';
      e.despesas.forEach((d, i) => {
        if (!d.tipo) er[`d_${i}_tipo`] = 'Selecione o tipo.';
        if (!String(d.descricao).trim()) er[`d_${i}_desc`] = 'Descreva a despesa.';
        const v = parseValor(d.valor); if (String(d.valor).trim() === '') er[`d_${i}_valor`] = 'Informe o valor.'; else if (isNaN(v) || v <= 0) er[`d_${i}_valor`] = 'Valor inválido.';
      });
    }
  }
  const n = mostrarErros(er, $('#formEnc'));
  $('#encErr').innerHTML = n ? `<div class="alert alert-err" style="margin:14px 20px 0">Revise ${n === 1 ? '1 campo destacado' : n + ' campos destacados'}.</div>` : '';
  if (n) return;
  const prev = a.realizacao;
  const r = { dataEfetiva: e.dataEfetiva, participantes: p === '' ? null : +p, csatRH: e.csatRH, csatEspectadores: e.csatEspectadores, nota,
    semCustoCliente: fin ? e.semCustoCliente : prev?.semCustoCliente ?? null,
    valorCobrado: fin ? valor : prev?.valorCobrado ?? null,
    houveGasto: fin ? e.houveGasto : prev?.houveGasto ?? null,
    despesas: fin ? (e.houveGasto ? e.despesas.map(d => ({ tipo: d.tipo, profissionalId: d.profissionalId || '', descricao: d.descricao.trim(), valor: parseValor(d.valor) })) : []) : prev?.despesas ?? [] };
  const novo = !prev;
  a.realizacao = r; a.status = 'realizada';
  const resumo = `${r.participantes == null ? 'participantes não informados' : r.participantes + ' participantes'}; CSAT RH: ${SN(r.csatRH)}; CSAT espectadores: ${SN(r.csatEspectadores)}` + (fin ? `; valor cobrado: ${fmtMoeda(r.valorCobrado)}; gasto Mast: ${fmtMoeda(gastoTotal(r))}` : '; valores não alterados') + '.';
  a.historico.push({ em: new Date().toISOString(), por: usr().nome, tipo: novo ? 'Realização' : 'Realização atualizada', texto: resumo });
  const nv = vincularSelecionadasEnc(a);
  salvar(); ui.encerrando = null; ui.enc = null;
  if (!retornoAposSalvar(a.id)) { toast((novo ? 'Realização registrada. Indicadores atualizados.' : 'Realização atualizada.') + (nv ? ` ${nv} ${nv === 1 ? 'nota de CSAT vinculada' : 'notas de CSAT vinculadas'}.` : '')); render(); }
}

/* ----- Solicitação de pagamento a prestadores externos ----- */
function secaoPagamento(a) {
  const ext = externosAcao(a); if (!ext.length) return '';
  if (!pode('pag_registrar')) return `<section class="panel" style="margin-top:16px"><div class="sec"><div class="sec-h"><h2>Pagamento a prestadores</h2></div><p class="hint">O controle de solicitação de pagamento é visível para usuários autorizados.</p></div></section>`;
  const edit = ui.pagEdit === a.id;
  const real = a.status === 'realizada';
  if (edit) {
    const d = ui.pagDraft;
    return `<form class="step-box" id="formPag" novalidate style="margin-top:16px">
      <div class="step-h"><h2>Solicitação de pagamento a prestadores</h2><p class="small muted">Pagamento previsto: 15 dias úteis após a realização (RPA) ou após o envio da Nota Fiscal (NF). Sem valores: os valores continuam na realização.</p></div>
      <div id="pagErr"></div>
      ${d.map((g, i) => { const p = prof(g.profissionalId); const prev = dataPagamento(a, g); return `<div class="sec"><div class="sec-h"><h2 style="text-transform:none;letter-spacing:0">${esc(p?.nome)} <span class="tag">${TIPO_PROF_C[p?.tipo] || ''}</span></h2></div><div class="grid">
        <div class="fld c3" id="w_pg_${i}_forma"><span class="lbl">Forma de pagamento</span><div class="radios" id="pg_${i}_forma" role="radiogroup">${Object.entries(FORMA_PAG).map(([v, t]) => `<label><input type="radio" name="pg_${i}_forma" data-pg="forma" data-i="${i}" value="${v}" ${g.forma === v ? 'checked' : ''}> ${t}</label>`).join('')}</div><div class="err-msg" id="err_pg_${i}_forma"></div></div>
        ${fld(`pg_${i}_nf`, 'Data de envio da NF', `<input type="date" class="inp" id="pg_${i}_nf" data-pg="dataNF" data-i="${i}" value="${g.dataNF || ''}">`, { cls: 'c3', hidden: g.forma !== 'NF' })}
        ${fld(`pg_${i}_ch`, 'Nº do chamado de pagamento', `<input class="inp" id="pg_${i}_ch" data-pg="chamado" data-i="${i}" value="${esc(g.chamado || '')}" maxlength="30" autocomplete="off">`, { cls: 'c3' })}
        ${fld(`pg_${i}_ab`, 'Data de abertura do chamado', `<input type="date" class="inp" id="pg_${i}_ab" data-pg="dataAbertura" data-i="${i}" value="${g.dataAbertura || ''}" max="${hojeSP()}">`, { cls: 'c3' })}
        <div class="full pg-prev" id="pg_${i}_prev">${previstoTxt(a, g)}</div>
      </div></div>`; }).join('')}
      <div class="form-foot"><button type="button" class="btn" data-a="pag-fechar">Cancelar</button><button type="submit" class="btn btn-p">Salvar solicitação</button></div>
    </form>`;
  }
  const linhas = ext.map(p => { const g = pagDe(a, p.id), ok = pagCompleto(g), prev = dataPagamento(a, g);
    return `<tr><td><b>${esc(p.nome)}</b><div class="c-sec">${TIPO_PROF[p.tipo]}</div></td><td>${g.forma ? FORMA_PAG[g.forma] : '—'}</td><td class="date">${g.forma === 'NF' ? (g.dataNF ? fmtData(g.dataNF) : '—') : '<span class="muted">não se aplica</span>'}</td><td>${esc(g.chamado || '—')}</td><td class="date">${g.dataAbertura ? fmtData(g.dataAbertura) : '—'}</td>
      <td class="date">${prev ? fmtData(prev) : `<span class="muted">${g.forma === 'NF' ? 'após envio da NF' : g.forma === 'RPA' ? 'após a realização' : '—'}</span>`}</td>
      <td>${ok ? '<span class="badge st-realizada">Registrada</span>' : real ? '<span class="badge st-pendente">Pendente</span>' : '<span class="badge st-cancelada">Após a realização</span>'}</td></tr>`; }).join('');
  return `<section class="panel" style="margin-top:16px"><div class="sec"><div class="sec-h"><h2>Pagamento a prestadores</h2>${a.status !== 'cancelada' ? `<button class="btn btn-sm" data-a="pag-editar">Registrar solicitação</button>` : ''}</div>
    <p class="hint" style="margin-bottom:10px">Prestadores externos e empresas prestadoras desta ação. ${real ? 'A falta de registro gera pendência.' : 'A pendência é gerada quando a ação for realizada.'} Pagamento previsto: 15 dias úteis (sem sábados, domingos e feriados nacionais).</p>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Prestador</th><th>Forma</th><th>Envio da NF</th><th>Chamado</th><th>Abertura</th><th>Pagamento previsto</th><th>Situação</th></tr></thead><tbody>${linhas}</tbody></table></div></div></section>`;
}
function previstoTxt(a, g) {
  const prev = dataPagamento(a, g);
  if (prev) return `Pagamento previsto: <b>${fmtData(prev)}</b> (15 dias úteis após ${g.forma === 'NF' ? 'o envio da NF em ' + fmtData(g.dataNF) : 'a realização em ' + fmtData(a.realizacao.dataEfetiva)})`;
  if (g.forma === 'NF') return 'Informe a data de envio da NF para calcular a data de pagamento.';
  if (g.forma === 'RPA') return 'A data de pagamento será calculada após o registro da realização.';
  return 'Escolha a forma de pagamento.';
}
function abrirPagamento(id) {
  const a = byId(DB.acoes, id); if (!a) return;
  ui.pagEdit = id; ui.pagDraft = externosAcao(a).map(p => clone(pagDe(a, p.id))); ui.editando = null; ui.encerrando = null;
}
function salvarPagamento() {
  const a = byId(DB.acoes, ui.pagEdit); if (!a) return;
  const e = {};
  ui.pagDraft.forEach((g, i) => {
    g.chamado = String(g.chamado || '').trim();
    if (g.forma !== 'NF') g.dataNF = '';
    if (g.dataAbertura && g.dataAbertura > hojeSP()) e[`pg_${i}_ab`] = 'A abertura não pode estar no futuro.';
    if (g.forma === 'NF' && g.dataNF && a.realizacao?.dataEfetiva && g.dataNF < a.realizacao.dataEfetiva) e[`pg_${i}_nf`] = 'O envio da NF não pode ser anterior à realização.';
  });
  const n = mostrarErros(e, $('#formPag'));
  $('#pagErr').innerHTML = n ? `<div class="alert alert-err" style="margin:14px 20px 0">Revise os campos destacados.</div>` : '';
  if (n) return;
  a.pagamentos = ui.pagDraft.filter(g => g.forma || g.chamado || g.dataAbertura || g.dataNF);
  const ok = externosAcao(a).filter(p => pagCompleto(pagDe(a, p.id))).length, tot = externosAcao(a).length;
  a.historico.push({ em: new Date().toISOString(), por: usr().nome, tipo: 'Solicitação de pagamento', texto: `${ok} de ${tot} prestador(es) com solicitação registrada.` });
  salvar(); ui.pagEdit = null; ui.pagDraft = null;
  if (!retornoAposSalvar(a.id)) { toast('Solicitação de pagamento salva.'); render(); }
}
function mudarStatus(id, novo) {
  const a = byId(DB.acoes, id); if (!a || !pode('acoes_editar')) return;
  const ant = a.status;
  if (!((ant === 'precificacao' && novo === 'aprovacao') || (ant === 'aprovacao' && ['agendada', 'precificacao'].includes(novo)))) return;
  a.status = novo;
  a.historico.push({ em: new Date().toISOString(), por: usr().nome, tipo: 'Situação', texto: `De “${STATUS_LONGO[ant]}” para “${STATUS_LONGO[novo]}”.` });
  salvar();
  const n = pendenciasAcao(a).length;
  toast(novo === 'agendada' ? `Ação agendada.${n ? ` ${n} ${n === 1 ? 'pendência de preparação' : 'pendências de preparação'} identificada(s).` : ''}` : `Situação alterada para “${STATUS_LONGO[novo]}”.`);
  render();
}
/* ---- src/5_ind.js ---- */
/* ===================== Indicadores ===================== */
function indPadrao() { const h = hojeSP(); return { mesDe: addMeses(h, -5).slice(0, 7), mesAte: addMeses(h, 1).slice(0, 7), clienteId: '', unidadeId: '', vinculo: '', tipoCliente: '', modalidade: '', categoriaId: '', prof: '' }; }
function filtrarInd(i) {
  return DB.acoes.filter(a => {
    const m = dataRef(a).slice(0, 7);
    if (i.mesDe && m < i.mesDe) return false; if (i.mesAte && m > i.mesAte) return false;
    if (i.clienteId && a.clienteId !== i.clienteId) return false;
    if (i.unidadeId && a.unidadeId !== i.unidadeId) return false;
    if (i.vinculo && a.vinculo !== i.vinculo) return false;
    if (i.tipoCliente && !(a.vinculo === 'Consultoria' && a.tipoCliente === i.tipoCliente)) return false;
    if (i.modalidade && a.modalidade !== i.modalidade) return false;
    if (i.categoriaId && a.categoriaId !== i.categoriaId) return false;
    if (i.prof && !a.profissionais.includes(i.prof)) return false;
    return true;
  });
}
function paginaIndOper() {
  if (!ui.ind) ui.ind = indPadrao();
  const i = ui.ind;
  const us = DB.unidades.filter(u => !i.clienteId || u.clienteId === i.clienteId);
  return `
  <div class="tab-acts"><p class="sub">Resultados mês a mês calculados a partir dos mesmos registros de Ações de Saúde.</p><button class="btn btn-g" data-a="ind-limpar">Limpar filtros</button></div>
  <section class="panel filters" aria-label="Filtros dos indicadores">
    <div class="frow">
      <div class="fld f-date"><label for="i_mesDe">Mês inicial</label><input type="month" class="inp" id="i_mesDe" data-i="mesDe" value="${i.mesDe}"></div>
      <div class="fld f-date"><label for="i_mesAte">Mês final</label><input type="month" class="inp" id="i_mesAte" data-i="mesAte" value="${i.mesAte}"></div>
      <div class="fld f-sel" style="width:220px"><label for="i_clienteId">Cliente</label><select class="inp" id="i_clienteId" data-i="clienteId">${opts(DB.clientes.slice().sort((a, b) => a.nome.localeCompare(b.nome)).map(c => [c.id, c.nome]), i.clienteId, 'Todos')}</select></div>
      <div class="fld f-sel"><label for="i_unidadeId">Unidade</label><select class="inp" id="i_unidadeId" data-i="unidadeId">${opts(us.map(u => [u.id, (i.clienteId ? '' : cli(u.clienteId)?.nome + ' — ') + u.nome]), i.unidadeId, 'Todas')}</select></div>
      <div class="fld f-sel" style="width:170px"><label for="i_vinculo">Vínculo</label><select class="inp" id="i_vinculo" data-i="vinculo">${opts(VINCULOS, i.vinculo, 'Todos')}</select></div>
      <div class="fld f-sel" style="width:170px"><label for="i_tipoCliente">Consultoria: tipo</label><select class="inp" id="i_tipoCliente" data-i="tipoCliente" ${i.vinculo && i.vinculo !== 'Consultoria' ? 'disabled' : ''}>${opts(TIPOS_CLIENTE, i.tipoCliente, 'Todos')}</select></div>
    </div>
    <div class="frow">
      <div class="fld f-sel" style="width:150px"><label for="i_modalidade">Modalidade</label><select class="inp" id="i_modalidade" data-i="modalidade">${opts(Object.entries(MODALIDADES), i.modalidade, 'Todas')}</select></div>
      <div class="fld f-sel"><label for="i_categoriaId">Categoria</label><select class="inp" id="i_categoriaId" data-i="categoriaId">${opts(DB.categorias.map(k => [k.id, k.nome]), i.categoriaId, 'Todas')}</select></div>
      <div class="fld f-sel" style="width:240px"><label for="i_prof">Profissional / prestador</label><select class="inp" id="i_prof" data-i="prof">${opcoesProf(i.prof)}</select></div>
    </div>
  </section>
  <p class="rule-note">Regra de data: ações realizadas contam pela <b>data efetiva</b>; agendadas e canceladas, pela <b>data programada</b>. Participações são a soma de participantes das ações (não são pessoas únicas). Percentuais de CSAT usam as ações realizadas do período como base.</p>
  <div id="indCorpo"></div>`;
}
posRender.indicadoresOper = () => renderIndCorpo();

function mesesEntre(a, b) { const r = []; let m = a + '-01'; while (m.slice(0, 7) <= b && r.length < 37) { r.push(m.slice(0, 7)); m = addMeses(m, 1); } return r; }
function renderIndCorpo() {
  const i = ui.ind, el = $('#indCorpo');
  if (!i.mesDe || !i.mesAte) { el.innerHTML = `<div class="panel empty"><b>Informe o mês inicial e o final.</b></div>`; return; }
  if (i.mesDe > i.mesAte) { el.innerHTML = `<div class="panel empty"><b>O mês inicial é posterior ao mês final.</b>Ajuste o período.</div>`; return; }
  const meses = mesesEntre(i.mesDe, i.mesAte);
  if (meses.length > 36) { el.innerHTML = `<div class="panel empty"><b>Período muito longo.</b>Selecione até 36 meses.</div>`; return; }
  const lista = filtrarInd(i);
  const fin = pode('ind_financeiros');
  const real = lista.filter(a => a.status === 'realizada'), ag = lista.filter(a => a.status === 'agendada'), canc = lista.filter(a => a.status === 'cancelada');
  const part = real.reduce((s, a) => s + (a.realizacao?.participantes || 0), 0);
  const nCli = new Set(real.map(a => a.clienteId)).size, nUni = new Set(real.map(a => a.unidadeId)).size;
  const csatRH = real.filter(a => a.realizacao?.csatRH === true).length, csatEsp = real.filter(a => a.realizacao?.csatEspectadores === true).length;
  const somaFin = arr => { let v = 0, sv = 0, g = 0, sg = 0; arr.forEach(a => { const r = a.realizacao; if (r.valorCobrado == null) sv++; else v += r.valorCobrado; const gt = gastoTotal(r); if (gt == null) sg++; else g += gt; }); return { v, sv, g, sg }; };
  const F = somaFin(real);
  const pend = ag.filter(pendente).length;
  if (!lista.length) { el.innerHTML = `<div class="panel empty"><b>Sem dados para o período e os filtros selecionados.</b>Nenhuma ação encontrada entre ${fmtMesLongo(i.mesDe)} e ${fmtMesLongo(i.mesAte)}.</div>`; return; }

  const kpi = (k, v, s = '') => `<div class="kpi"><div class="k">${k}</div><div class="v">${v}</div>${s ? `<div class="s">${s}</div>` : ''}</div>`;
  let html = `<div class="kpis">
    ${kpi('Ações realizadas', fmtNum(real.length))}
    ${kpi('Ações agendadas', fmtNum(ag.length), pend ? `${pend} com atualização pendente` : '')}
    ${kpi('Ações canceladas', fmtNum(canc.length))}
    ${kpi('Participações', fmtNum(part), 'Soma de participantes')}
    ${kpi('Clientes atendidos', fmtNum(nCli), `${fmtNum(nUni)} ${nUni === 1 ? 'unidade' : 'unidades'}`)}
    ${kpi('CSAT enviado ao RH', fmtPct(csatRH, real.length), real.length ? `${csatRH} de ${real.length} realizadas` : '')}
    ${kpi('CSAT aos espectadores', fmtPct(csatEsp, real.length), real.length ? `${csatEsp} de ${real.length} realizadas` : '')}
    ${fin ? kpi('Valor cobrado dos clientes', fmtMoeda(F.v), F.sv ? `${F.sv} realizada(s) sem valor informado` : 'Ações realizadas') : ''}
    ${fin ? kpi('Gastos da Mast', fmtMoeda(F.g), F.sg ? `${F.sg} realizada(s) sem gasto informado` : 'Ações realizadas') : ''}
  </div>`;

  // Evolução mensal
  const porMes = meses.map(m => { const l = lista.filter(a => dataRef(a).slice(0, 7) === m); const r = l.filter(a => a.status === 'realizada');
    return { m, ag: l.filter(a => a.status === 'agendada').length, re: r.length, ca: l.filter(a => a.status === 'cancelada').length, part: r.reduce((s, a) => s + a.realizacao.participantes, 0),
      rh: r.filter(a => a.realizacao.csatRH).length, esp: r.filter(a => a.realizacao.csatEspectadores).length, ...somaFin(r) }; });
  html += `<section class="panel"><div class="sec"><div class="sec-h"><h2>Evolução mensal</h2><div class="legend"><span><i style="background:var(--navy)"></i>Realizadas</span><span><i style="background:#7c9fd3"></i>Agendadas</span><span><i style="background:#b9c0ca"></i>Canceladas</span></div></div>
    <div class="chart-wrap">${graficoMensal(porMes, el.clientWidth - 42)}</div></div>
    <div class="tbl-wrap" style="border-top:1px solid var(--border)"><table class="tbl"><thead><tr><th>Mês</th><th class="num">Realizadas</th><th class="num">Agendadas</th><th class="num">Canceladas</th><th class="num">Participações</th><th class="num">CSAT RH</th><th class="num">CSAT espectadores</th>${fin ? '<th class="num">Valor cobrado</th><th class="num">Gastos da Mast</th>' : ''}</tr></thead>
    <tbody>${porMes.map(x => `<tr><td class="nowrap">${fmtMesLongo(x.m)}</td><td class="num">${x.re}</td><td class="num">${x.ag}</td><td class="num">${x.ca}</td><td class="num">${fmtNum(x.part)}</td><td class="num">${fmtPct(x.rh, x.re)}</td><td class="num">${fmtPct(x.esp, x.re)}</td>${fin ? `<td class="num">${x.re ? fmtMoeda(x.v) + (x.sv ? '*' : '') : '—'}</td><td class="num">${x.re ? fmtMoeda(x.g) + (x.sg ? '*' : '') : '—'}</td>` : ''}</tr>`).join('')}
    <tr><td><b>Total</b></td><td class="num"><b>${real.length}</b></td><td class="num"><b>${ag.length}</b></td><td class="num"><b>${canc.length}</b></td><td class="num"><b>${fmtNum(part)}</b></td><td class="num"><b>${fmtPct(csatRH, real.length)}</b></td><td class="num"><b>${fmtPct(csatEsp, real.length)}</b></td>${fin ? `<td class="num"><b>${fmtMoeda(F.v)}</b></td><td class="num"><b>${fmtMoeda(F.g)}</b></td>` : ''}</tr></tbody></table></div>
    ${fin && (F.sv || F.sg) ? '<p class="hint" style="padding:8px 12px">* Mês com ações realizadas sem valor informado; elas não entram na soma.</p>' : ''}</section>`;

  // Comparativos (ações realizadas)
  const contar = (arr, fn) => { const m = new Map(); arr.forEach(a => { const k = fn(a); m.set(k, (m.get(k) || 0) + 1); }); return [...m.entries()].sort((a, b) => b[1] - a[1]); };
  const barras = (titulo, pares) => { const max = Math.max(1, ...pares.map(p => p[1])); return `<section class="panel"><div class="sec"><div class="sec-h"><h2>${titulo}</h2><span class="hint">Ações realizadas</span></div>
    ${pares.length ? `<div class="bars">${pares.map(([k, v]) => `<div class="br"><span title="${esc(k)}">${esc(k)}</span><div class="track"><div class="fill" style="width:${v / max * 100}%"></div></div><span class="num">${v}</span></div>`).join('')}</div>` : '<p class="muted">Sem dados</p>'}</div></section>`; };
  const ouro = TIPOS_CLIENTE.map(t => { const r = real.filter(a => a.vinculo === 'Consultoria' && a.tipoCliente === t); return { t, n: r.length, part: r.reduce((s, a) => s + a.realizacao.participantes, 0), cli: new Set(r.map(a => a.clienteId)).size, rh: r.filter(a => a.realizacao.csatRH).length, ...somaFin(r) }; });
  html += `<div class="g3" style="margin-top:16px">
    ${barras('Distribuição por vínculo', contar(real, a => a.vinculo))}
    ${barras('Distribuição por modalidade', contar(real, a => MODALIDADES[a.modalidade]))}
    ${barras('Distribuição por categoria', contar(real, a => cat(a.categoriaId)?.nome || '—'))}
  </div>
  <section class="panel" style="margin-top:16px"><div class="sec"><div class="sec-h"><h2>Consultoria: Ouro, Prata e Bronze</h2><span class="hint">Ações realizadas, pela classificação registrada em cada ação</span></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tipo de Cliente</th><th class="num">Realizadas</th><th class="num">Participações</th><th class="num">Clientes atendidos</th><th class="num">CSAT enviado ao RH</th>${fin ? '<th class="num">Valor cobrado</th><th class="num">Gastos da Mast</th>' : ''}</tr></thead>
      <tbody>${ouro.map(o => `<tr><td>${badgeTC(o.t)}</td><td class="num">${o.n}</td><td class="num">${fmtNum(o.part)}</td><td class="num">${o.cli}</td><td class="num">${fmtPct(o.rh, o.n)}</td>${fin ? `<td class="num">${o.n ? fmtMoeda(o.v) : '—'}</td><td class="num">${o.n ? fmtMoeda(o.g) : '—'}</td>` : ''}</tr>`).join('')}</tbody></table></div></div></section>
  ${!fin ? '<p class="hint" style="margin-top:12px">Indicadores financeiros não fazem parte do seu acesso.</p>' : ''}`;
  el.innerHTML = html;
}
function graficoMensal(dados, larg) {
  const W = Math.max(520, dados.length * 64 + 50, larg || 0), H = 230, L = 36, B = 28, T = 14, Rr = 10;
  const max = Math.max(1, ...dados.map(d => Math.max(d.re, d.ag, d.ca)));
  const passo = max <= 5 ? 1 : max <= 10 ? 2 : max <= 25 ? 5 : 10;
  const topo = Math.ceil(max / passo) * passo;
  const y = v => T + (H - T - B) * (1 - v / topo);
  const gw = (W - L - Rr) / dados.length, bw = Math.min(16, gw / 4.2);
  let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Ações por mês: realizadas, agendadas e canceladas">`;
  for (let v = 0; v <= topo; v += passo) s += `<line x1="${L}" x2="${W - Rr}" y1="${y(v)}" y2="${y(v)}" stroke="#e7ebf0"/><text x="${L - 6}" y="${y(v) + 4}" font-size="11" text-anchor="end" fill="#6b7686">${v}</text>`;
  dados.forEach((d, i) => {
    const cx = L + gw * i + gw / 2;
    [[d.re, '#173F70'], [d.ag, '#7c9fd3'], [d.ca, '#b9c0ca']].forEach(([v, c], j) => {
      const x = cx + (j - 1.5) * (bw + 2) + 1, yy = y(v);
      s += `<rect x="${x}" y="${yy}" width="${bw}" height="${Math.max(0, H - B - yy)}" fill="${c}" rx="1.5"><title>${fmtMesLongo(d.m)}: ${v} ${['realizadas', 'agendadas', 'canceladas'][j]}</title></rect>`;
      if (v) s += `<text x="${x + bw / 2}" y="${yy - 3}" font-size="10" text-anchor="middle" fill="#3f4a59">${v}</text>`;
    });
    s += `<text x="${cx}" y="${H - 9}" font-size="11.5" text-anchor="middle" fill="#3f4a59">${fmtMes(d.m)}</text>`;
  });
  return s + `<line x1="${L}" x2="${W - Rr}" y1="${H - B}" y2="${H - B}" stroke="#aab3bf"/></svg>`;
}
/* ---- src/6_cad.js ---- */
/* ===================== Cadastros ===================== */
const CAD_TABS = [['clientes', 'Clientes e unidades'], ['operadoras', 'Operadoras'], ['profissionais', 'Profissionais e prestadores'], ['categorias', 'Categorias'], ['tipos', 'Tipos de ação']];
function paginaCadastros() {
  const g = pode('cad_gerenciar');
  let corpo = '';
  if (ui.cadTab === 'clientes') corpo = ui.impContratos ? previaContratos() : ui.importacao ? previaImportacao() : ui.cadCliente ? detalheCliente(ui.cadCliente) : listaClientes();
  if (ui.cadTab === 'operadoras') corpo = listaOperadoras();
  if (ui.cadTab === 'profissionais') corpo = listaSimples('prof', DB.profissionais, ['Nome', 'Tipo', 'Especialidade / serviço', 'Telefone', 'E-mail', 'Situação'], p => [`${esc(p.nome)}${tagDemo(p)}`, TIPO_PROF[p.tipo], esc(p.especialidade), esc(p.telefone || '—'), esc(p.email || '—'), p.ativo ? 'Ativo' : '<span class="muted">Inativo</span>'], 'Novo profissional ou prestador');
  if (ui.cadTab === 'categorias') corpo = listaSimples('cat', DB.categorias, ['Categoria', 'Tipos de ação', 'Situação'], k => [`${esc(k.nome)}${tagDemo(k)}`, `<span class="tab-nums">${DB.tiposAcao.filter(t => t.categoriaId === k.id).length}</span>`, k.ativo ? 'Ativa' : '<span class="muted">Inativa</span>'], 'Nova categoria');
  if (ui.cadTab === 'tipos') corpo = listaSimples('tipo', DB.tiposAcao.slice().sort((a, b) => (cat(a.categoriaId)?.nome + a.nome).localeCompare(cat(b.categoriaId)?.nome + b.nome)), ['Ação', 'Categoria', 'Situação'], t => [`${esc(t.nome)}${tagDemo(t)}`, esc(cat(t.categoriaId)?.nome), t.ativo ? 'Ativa' : '<span class="muted">Inativa</span>'], 'Novo tipo de ação');
  return `<div class="page-head"><div><h1>Cadastros</h1><p class="sub">${g ? 'Opções padronizadas usadas no cadastro das ações.' : 'Consulta das opções padronizadas usadas nas ações.'}</p></div></div>
    <div class="tabs" role="tablist">${CAD_TABS.map(([k, t]) => `<button role="tab" aria-selected="${ui.cadTab === k}" class="${ui.cadTab === k ? 'on' : ''}" data-a="cad-tab" data-v="${k}">${t}</button>`).join('')}</div>${corpo}`;
}
function listaSimples(tipo, itens, cab, linha, rotuloNovo) {
  const g = pode('cad_gerenciar');
  return `<div class="panel"><div class="tbl-foot" style="border-top:0;border-bottom:1px solid var(--border)"><span>${itens.length} registros · inativos não aparecem para novas ações</span>${g ? `<button class="btn btn-p btn-sm" data-a="cad-${tipo}-novo">${IC.mais}${rotuloNovo}</button>` : ''}</div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr>${cab.map(c => `<th>${c}</th>`).join('')}${g ? '<th class="act"></th>' : ''}</tr></thead>
    <tbody>${itens.map(x => `<tr>${linha(x).map(c => `<td>${c}</td>`).join('')}${g ? `<td class="act"><button class="btn btn-sm" data-a="cad-${tipo}-editar" data-id="${x.id}">Editar</button></td>` : ''}</tr>`).join('')}</tbody></table></div></div>`;
}
function listaClientes() {
  const g = pode('cad_gerenciar'), imp = pode('cad_importar');
  const q = norm(ui.cadQ);
  const lista = DB.clientes.filter(c => !q || norm(c.nome).includes(q) || DB.unidades.some(u => u.clienteId === c.id && (norm(u.nome).includes(q) || soDig(u.cnpj).includes(soDig(q) || '#')))).sort((a, b) => a.nome.localeCompare(b.nome));
  return `<div class="panel">
    <div class="frow" style="padding:12px 16px;border-bottom:1px solid var(--border)">
      <div class="fld f-q"><label for="cadQ">Pesquisar cliente, unidade ou CNPJ</label><input type="search" class="inp" id="cadQ" value="${esc(ui.cadQ)}"></div>
      <div class="actions">
        ${imp ? `<button class="btn" data-a="modelo">${IC.baixar}Modelo de clientes</button><button class="btn" data-a="importar">Importar clientes</button><input type="file" id="impFile" accept=".xlsx,.xls" hidden><button class="btn" data-a="modelo-contratos">${IC.baixar}Modelo de contratos</button><button class="btn" data-a="importar-contratos">Importar contratos</button><input type="file" id="impKFile" accept=".xlsx,.xls" hidden>` : ''}
        ${g ? `<button class="btn btn-p" data-a="cad-cli-novo">${IC.mais}Novo cliente</button>` : ''}
      </div>
    </div>
    ${lista.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Cliente</th><th>Tipo de vínculo</th><th>Tipo de Cliente</th><th>Situação</th><th>Módulos</th><th class="num">Unidades</th><th class="num">Ações</th><th class="act"></th></tr></thead><tbody>
      ${lista.map(c => `<tr class="click" data-a="cad-cli-abrir" data-id="${c.id}"><td><b>${esc(c.nome)}</b></td><td>${esc(c.vinculo)}${c.vinculo === 'Outros' ? `<div class="l2">${esc(c.vinculoOutro)}</div>` : ''}</td><td>${badgeTC(c.tipoCliente) || '<span class="muted">—</span>'}</td><td>${(s => `<span class="badge ${s.cls}">${s.t}</span>`)(situacaoCli(ensureCli(c)))}</td><td class="small">${Object.entries(MODULOS).filter(([k]) => c.modulos?.[k]).map(([, t]) => t.replace(' de Saúde', '').replace('Envio de ', '')).join(', ') || '—'}</td>
        <td class="num">${DB.unidades.filter(u => u.clienteId === c.id).length}</td><td class="num">${DB.acoes.filter(a => a.clienteId === c.id).length}</td><td class="act"><button class="btn btn-sm" data-a="cad-cli-abrir" data-id="${c.id}">Ver unidades</button></td></tr>`).join('')}
    </tbody></table></div>` : `<div class="empty"><b>Nenhum cliente encontrado.</b>Revise a pesquisa.</div>`}</div>`;
}
function detalheCliente(id) {
  const c = cli(id); if (!c) { ui.cadCliente = null; return listaClientes(); }
  const g = pode('cad_gerenciar');
  const us = DB.unidades.filter(u => u.clienteId === id);
  return `<div class="crumb"><button class="btn btn-g btn-sm" data-a="cad-cli-voltar">${IC.voltar}Voltar para clientes</button></div>
  <div class="panel"><div class="sec"><div class="sec-h"><h2>${esc(c.nome)}</h2>${g ? `<button class="btn btn-sm" data-a="cad-cli-editar" data-id="${c.id}">Editar cliente</button>` : ''}</div>
    <dl class="kv"><div><dt>Tipo de vínculo</dt><dd>${esc(c.vinculo)}${c.vinculo === 'Outros' ? ' — ' + esc(c.vinculoOutro) : ''}</dd></div><div><dt>Tipo de Cliente</dt><dd>${badgeTC(c.tipoCliente) || '—'}</dd></div>
    <div><dt>Unidades</dt><dd>${us.length}</dd></div><div><dt>Ações registradas</dt><dd>${DB.acoes.filter(a => a.clienteId === c.id).length}</dd></div></dl></div>
    ${detalheClienteExtra(c)}
    <div class="sec"><div class="sec-h"><h2>Unidades</h2>${g ? `<button class="btn btn-p btn-sm" data-a="cad-uni-novo" data-id="${c.id}">${IC.mais}Nova unidade</button>` : ''}</div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Unidade</th><th>CNPJ</th><th>Endereço</th><th>Contato</th><th>Gestor de Relacionamento</th>${g ? '<th class="act"></th>' : ''}</tr></thead><tbody>
      ${us.map(u => `<tr><td><b>${esc(u.nome)}</b></td><td class="nowrap tab-nums">${esc(u.cnpj)}</td><td>${esc(u.endereco)}</td><td>${esc(u.contatoNome)}<div class="l2">${esc(u.contatoTel)}${u.contatoEmail ? ' · ' + esc(u.contatoEmail) : ''}</div>${(u.contatosExtras || []).map(x => `<div class="l2">${esc(x.nome)}${x.cargo ? ' (' + esc(x.cargo) + ')' : ''} · ${esc([x.tel, x.email].filter(Boolean).join(' · '))}</div>`).join('')}</td><td>${esc(u.gestorNome)}<div class="l2">${esc(u.gestorEmail)}</div></td>${g ? `<td class="act nowrap"><button class="btn btn-sm" data-a="cad-uni-editar" data-id="${u.id}">Editar</button> <button class="btn btn-sm" data-a="cad-uni-contatos" data-id="${u.id}">Contatos</button></td>` : ''}</tr>`).join('') || `<tr><td colspan="6" class="muted">Nenhuma unidade cadastrada.</td></tr>`}
    </tbody></table></div></div></div>`;
}

let modalSalvar = null;
function modalForm(titulo, corpo, salvarFn, onBind) {
  modalSalvar = salvarFn;
  abrirModal({ titulo, corpo: `<div class="grid">${corpo}</div>`, rodape: `<button class="btn" data-a="modal-fechar">Cancelar</button><button class="btn btn-p" data-a="m-salvar">Salvar</button>`, onBind });
}
const mv = id => ($('#' + id)?.value || '').trim();
function modalCliente(c) {
  const n = !c; c = c || { nome: '', vinculo: '', vinculoOutro: '', tipoCliente: '' };
  modalForm(n ? 'Novo cliente' : 'Editar cliente',
    fld('m_nome', 'Nome do cliente', `<input class="inp" id="m_nome" value="${esc(c.nome)}" maxlength="120">`, { req: 1, cls: 'full' }) +
    fld('m_vinculo', 'Tipo de vínculo', `<select class="inp" id="m_vinculo">${opts(VINCULOS, c.vinculo)}</select>`, { req: 1, cls: 'c6' }) +
    fld('m_tipoCliente', 'Tipo de Cliente', `<select class="inp" id="m_tipoCliente">${opts(TIPOS_CLIENTE, c.tipoCliente)}</select>`, { req: 1, cls: 'c6', hidden: c.vinculo !== 'Consultoria' }) +
    fld('m_vinculoOutro', 'Especificação de Outros', `<input class="inp" id="m_vinculoOutro" value="${esc(c.vinculoOutro)}" maxlength="60">`, { req: 1, cls: 'c6', hidden: c.vinculo !== 'Outros' }) +
    (n ? '' : `<div class="full hint">Alterar vínculo ou classificação não modifica ações já registradas: cada ação guarda a classificação vigente quando foi cadastrada.</div>`),
    () => {
      const d = { nome: mv('m_nome'), vinculo: mv('m_vinculo'), tipoCliente: mv('m_tipoCliente'), vinculoOutro: mv('m_vinculoOutro') }, e = {};
      if (!d.nome) e.m_nome = 'Informe o nome.'; else if (DB.clientes.some(x => x !== c && norm(x.nome) === norm(d.nome))) e.m_nome = 'Já existe um cliente com este nome.';
      if (!d.vinculo) e.m_vinculo = 'Selecione o vínculo.';
      if (d.vinculo === 'Consultoria' && !d.tipoCliente) e.m_tipoCliente = 'Obrigatório para Consultoria.';
      if (d.vinculo === 'Outros' && !d.vinculoOutro) e.m_vinculoOutro = 'Especifique o vínculo.';
      if (mostrarErros(e, $('#modalRoot'))) return false;
      if (d.vinculo !== 'Consultoria') d.tipoCliente = ''; if (d.vinculo !== 'Outros') d.vinculoOutro = '';
      if (!n && c.tipoCliente !== d.tipoCliente) { ensureCli(c); histCli(c, 'Classificação', `De ${c.tipoCliente || '—'} para ${d.tipoCliente || '—'}. Comitês e resultados já registrados mantêm a classificação usada.`); }
      if (n) { const id = 'c' + Date.now().toString(36); const nc = ensureCli({ id, ...d }); histCli(nc, 'Cadastro', 'Cliente incluído.'); DB.clientes.push(nc); ui.cadCliente = id; toast('Cliente cadastrado. Inclua as unidades.'); }
      else { Object.assign(c, d); toast('Cliente atualizado.'); }
      return true;
    });
}
function modalUnidade(u, clienteId) {
  const n = !u; u = u || { nome: '', cnpj: '', endereco: '', contatoNome: '', contatoTel: '', contatoEmail: '', gestorNome: '', gestorEmail: '' };
  const i = (k, l, o = {}) => fld('m_' + k, l, `<input class="inp" id="m_${k}" value="${esc(u[k])}" maxlength="${o.max || 120}" ${o.attrs || ''}>`, { req: o.req, cls: o.cls || 'c6' });
  modalForm(n ? 'Nova unidade' : 'Editar unidade',
    i('nome', 'Unidade', { req: 1 }) + i('cnpj', 'CNPJ da unidade', { req: 1, attrs: 'inputmode="numeric" placeholder="00.000.000/0000-00"' }) + i('endereco', 'Endereço completo', { cls: 'full', max: 200 }) +
    i('contatoNome', 'Nome do contato', { cls: '' }) + i('contatoTel', 'Telefone', { cls: '' }) + i('contatoEmail', 'E-mail do cliente', { cls: '' }) + i('gestorNome', 'Nome do gestor de Relacionamento') + i('gestorEmail', 'E-mail do gestor de Relacionamento'),
    () => {
      const d = {}; ['nome', 'cnpj', 'endereco', 'contatoNome', 'contatoTel', 'contatoEmail', 'gestorNome', 'gestorEmail'].forEach(k => d[k] = mv('m_' + k)); const e = {};
      if (!d.nome) e.m_nome = 'Informe o nome da unidade.';
      if (!d.cnpj) e.m_cnpj = 'Informe o CNPJ.'; else if (!cnpjValido(d.cnpj)) e.m_cnpj = 'CNPJ inválido. Confira os dígitos.'; else if (DB.unidades.some(x => x !== u && soDig(x.cnpj) === soDig(d.cnpj))) e.m_cnpj = 'CNPJ já cadastrado em outra unidade.';
      if (d.contatoEmail && !emailOk(d.contatoEmail)) e.m_contatoEmail = 'E-mail inválido.';
      if (d.gestorEmail && !emailOk(d.gestorEmail)) e.m_gestorEmail = 'E-mail inválido.';
      if (mostrarErros(e, $('#modalRoot'))) return false;
      d.cnpj = fmtCNPJ(d.cnpj);
      if (n) { DB.unidades.push({ id: 'u' + Date.now().toString(36), clienteId, ...d }); toast('Unidade cadastrada.'); } else { Object.assign(u, d); toast('Unidade atualizada. Ações já registradas mantêm os dados informados nelas.'); }
      return true;
    });
}
function modalProf(p) {
  const n = !p; p = p || { nome: '', tipo: '', especialidade: '', telefone: '', email: '', ativo: true };
  modalForm(n ? 'Novo profissional ou prestador' : 'Editar profissional ou prestador',
    fld('m_nome', 'Nome', `<input class="inp" id="m_nome" value="${esc(p.nome)}" maxlength="120">`, { req: 1, cls: 'full' }) +
    fld('m_tipo', 'Tipo', `<select class="inp" id="m_tipo">${opts(Object.entries(TIPO_PROF), p.tipo)}</select>`, { req: 1, cls: 'c6' }) +
    fld('m_esp', 'Especialidade / serviço', `<input class="inp" id="m_esp" value="${esc(p.especialidade)}" maxlength="80">`, { cls: 'c6' }) +
    fld('m_tel', 'Telefone', `<input class="inp" id="m_tel" type="tel" value="${esc(p.telefone || '')}" maxlength="20">`, { cls: 'c6', hint: 'Exibido automaticamente nas ações.' }) +
    fld('m_email', 'E-mail', `<input class="inp" id="m_email" type="email" value="${esc(p.email || '')}" maxlength="120">`, { cls: 'c6' }) +
    `<div class="full"><label class="check"><input type="checkbox" id="m_ativo" ${p.ativo ? 'checked' : ''}> Ativo (disponível para novas ações)</label></div>`,
    () => {
      const d = { nome: mv('m_nome'), tipo: mv('m_tipo'), especialidade: mv('m_esp'), telefone: mv('m_tel'), email: mv('m_email'), ativo: $('#m_ativo').checked }, e = {};
      if (!d.nome) e.m_nome = 'Informe o nome.'; if (!d.tipo) e.m_tipo = 'Selecione o tipo.'; if (d.email && !emailOk(d.email)) e.m_email = 'E-mail inválido.';
      if (mostrarErros(e, $('#modalRoot'))) return false;
      if (n) DB.profissionais.push({ id: 'p' + Date.now().toString(36), ...d }); else Object.assign(p, d);
      toast(n ? 'Cadastro incluído.' : 'Cadastro atualizado.'); return true;
    });
}
function modalCat(k) {
  const n = !k; k = k || { nome: '', ativo: true };
  modalForm(n ? 'Nova categoria' : 'Editar categoria',
    fld('m_nome', 'Categoria', `<input class="inp" id="m_nome" value="${esc(k.nome)}" maxlength="80">`, { req: 1, cls: 'full' }) +
    `<div class="full"><label class="check"><input type="checkbox" id="m_ativo" ${k.ativo ? 'checked' : ''}> Ativa</label></div>`,
    () => {
      const d = { nome: mv('m_nome'), ativo: $('#m_ativo').checked };
      if (mostrarErros(!d.nome ? { m_nome: 'Informe o nome.' } : DB.categorias.some(x => x !== k && norm(x.nome) === norm(d.nome)) ? { m_nome: 'Categoria já existe.' } : {}, $('#modalRoot'))) return false;
      if (n) DB.categorias.push({ id: 'k' + Date.now().toString(36), ...d }); else Object.assign(k, d);
      toast(n ? 'Categoria incluída.' : 'Categoria atualizada.'); return true;
    });
}
function modalTipo(t) {
  const n = !t; t = t || { nome: '', categoriaId: '', ativo: true };
  modalForm(n ? 'Novo tipo de ação' : 'Editar tipo de ação',
    fld('m_nome', 'Ação', `<input class="inp" id="m_nome" value="${esc(t.nome)}" maxlength="100">`, { req: 1, cls: 'full' }) +
    fld('m_cat', 'Categoria', `<select class="inp" id="m_cat">${opts(DB.categorias.map(k => [k.id, k.nome]), t.categoriaId)}</select>`, { req: 1, cls: 'c6' }) +
    `<div class="full"><label class="check"><input type="checkbox" id="m_ativo" ${t.ativo ? 'checked' : ''}> Ativa</label></div>`,
    () => {
      const d = { nome: mv('m_nome'), categoriaId: mv('m_cat'), ativo: $('#m_ativo').checked }, e = {};
      if (!d.nome) e.m_nome = 'Informe o nome.'; if (!d.categoriaId) e.m_cat = 'Selecione a categoria.';
      if (mostrarErros(e, $('#modalRoot'))) return false;
      if (n) DB.tiposAcao.push({ id: 't' + Date.now().toString(36), ...d }); else Object.assign(t, d);
      toast(n ? 'Tipo de ação incluído.' : 'Tipo de ação atualizado.'); return true;
    });
}

/* ----- Importação de clientes ----- */
const MODELO_COLS = ['Cliente', 'CNPJ da unidade', 'Unidade', 'Tipo de vínculo', 'Especificação de Outros', 'Tipo de Cliente', 'Endereço completo', 'Nome do contato', 'Telefone', 'E-mail do cliente', 'Nome do gestor de Relacionamento', 'E-mail do gestor de Relacionamento'];
const MODELO_KEYS = ['cliente', 'cnpj', 'unidade', 'vinculo', 'vinculoOutro', 'tipoCliente', 'endereco', 'contatoNome', 'contatoTel', 'contatoEmail', 'gestorNome', 'gestorEmail'];
function baixarModelo() {
  if (!pode('cad_importar')) return;
  if (!xlsxOk()) return toast('Modelo indisponível: a biblioteca de planilhas não foi carregada nesta visualização.', 'err');
  const ex = [
    ['Cliente Exemplo Ltda. (fictício)', gerarCNPJ('987654320001'), 'Matriz', 'Consultoria', '', 'Ouro', 'Rua Exemplo, 100 – Cidade/UF', 'Nome do contato', '(00) 0000-0000', 'contato@cliente.exemplo.com', 'Nome do gestor', 'gestor@mast.exemplo.com'],
    ['Cliente Exemplo Ltda. (fictício)', gerarCNPJ('987654320002'), 'Filial Norte', 'Consultoria', '', 'Ouro', 'Av. Exemplo, 200 – Cidade/UF', 'Nome do contato', '(00) 0000-0001', 'filial@cliente.exemplo.com', 'Nome do gestor', 'gestor@mast.exemplo.com'],
    ['Parceiro Exemplo (fictício)', gerarCNPJ('123123120001'), 'Sede', 'Outros', 'Parceria institucional', '', 'Rua Modelo, 50 – Cidade/UF', 'Nome do contato', '(00) 0000-0002', 'parceiro@exemplo.com', 'Nome do gestor', 'gestor@mast.exemplo.com'],
  ];
  const ws = criarAba(MODELO_COLS.map((t, i) => ({ t, w: [30, 20, 18, 18, 22, 14, 38, 20, 16, 28, 26, 30][i] })), ex);
  const inst = criarAba([{ t: 'Instruções', w: 110 }], [
    ['Preencha uma linha por unidade, na aba “Clientes”. Apague as linhas de exemplo antes de importar.'],
    ['Tipo de vínculo: Ocupacional, Consultoria, Zenith, Prospect, Contratação Pontual ou Outros.'],
    ['Tipo de Cliente (Ouro, Prata ou Bronze) é obrigatório quando o vínculo for Consultoria.'],
    ['Especificação de Outros é obrigatória quando o vínculo for Outros.'],
    ['CNPJ da unidade é obrigatório e deve ser válido. CNPJs já cadastrados aparecem como duplicidade na prévia.'],
    ['Unidades de um mesmo cliente devem ter o mesmo vínculo e o mesmo Tipo de Cliente.'],
  ]);
  baixarXlsx('modelo_importacao_clientes.xlsx', [{ nome: 'Clientes', ws }, { nome: 'Instruções', ws: inst }]);
}
async function importarArquivo(file) {
  if (!file) return;
  if (!xlsxOk()) return toast('Importação indisponível: a biblioteca de planilhas não foi carregada nesta visualização.', 'err');
  let rows;
  try {
    const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
    const ws = wb.Sheets['Clientes'] || wb.Sheets[wb.SheetNames[0]];
    rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: false, blankrows: false });
  } catch (e) { return toast('Não foi possível ler o arquivo. Use o modelo .xlsx disponível nesta tela.', 'err'); }
  if (!rows.length) return toast('A planilha está vazia.', 'err');
  const cab = rows[0].map(norm);
  const idx = MODELO_COLS.map(c => cab.indexOf(norm(c)));
  const falt = MODELO_COLS.filter((c, i) => idx[i] < 0);
  if (falt.length) return toast('Colunas ausentes no arquivo: ' + falt.join(', ') + '. Baixe o modelo e mantenha o cabeçalho.', 'err');
  const linhas = [];
  rows.slice(1).forEach((r, n) => {
    const d = {}; MODELO_KEYS.forEach((k, i) => d[k] = String(r[idx[i]] ?? '').trim());
    if (MODELO_KEYS.every(k => !d[k])) return;
    linhas.push({ linha: n + 2, d, erros: [], avisos: [], situacao: 'nova', acao: 'importar' });
  });
  if (!linhas.length) return toast('Nenhuma linha preenchida encontrada abaixo do cabeçalho.', 'err');
  const vistosCnpj = {}, clientesArq = {};
  linhas.forEach(l => {
    const d = l.d, E = m => l.erros.push(m), A = m => l.avisos.push(m);
    if (!d.cliente) E('Cliente não informado.'); else if (/\(fict[ií]cio\)/i.test(d.cliente)) E('Linha de exemplo do modelo: apague antes de importar.');
    if (!d.unidade) E('Unidade não informada.');
    const v = VINCULOS.find(x => norm(x) === norm(d.vinculo)); if (!d.vinculo) E('Tipo de vínculo não informado.'); else if (!v) E(`Tipo de vínculo “${d.vinculo}” não reconhecido.`); else d.vinculo = v;
    const t = TIPOS_CLIENTE.find(x => norm(x) === norm(d.tipoCliente));
    if (d.vinculo === 'Consultoria') { if (!d.tipoCliente) E('Consultoria exige Tipo de Cliente (Ouro, Prata ou Bronze).'); else if (!t) E(`Tipo de Cliente “${d.tipoCliente}” inválido: use Ouro, Prata ou Bronze.`); else d.tipoCliente = t; }
    else if (d.tipoCliente) { A('Tipo de Cliente ignorado: aplica-se apenas a Consultoria.'); d.tipoCliente = ''; }
    if (d.vinculo === 'Outros' && !d.vinculoOutro) E('Vínculo “Outros” exige a especificação.');
    if (d.vinculo !== 'Outros' && d.vinculoOutro) { A('Especificação de Outros ignorada.'); d.vinculoOutro = ''; }
    if (!d.cnpj) E('CNPJ não informado.'); else if (!cnpjValido(d.cnpj)) E('CNPJ inválido.');
    else {
      const c = soDig(d.cnpj); d.cnpj = fmtCNPJ(c);
      if (vistosCnpj[c]) E(`CNPJ repetido na linha ${vistosCnpj[c]}.`); else vistosCnpj[c] = l.linha;
      const ex = DB.unidades.find(u => soDig(u.cnpj) === c);
      if (ex) { l.situacao = 'duplicada'; l.acao = 'ignorar'; l.existe = ex.id; A(`CNPJ já cadastrado: ${cli(ex.clienteId)?.nome} — ${ex.nome}.`); }
    }
    if (d.contatoEmail && !emailOk(d.contatoEmail)) E('E-mail do cliente inválido.');
    if (d.gestorEmail && !emailOk(d.gestorEmail)) E('E-mail do gestor inválido.');
    if (d.cliente) {
      const exC = DB.clientes.find(c => norm(c.nome) === norm(d.cliente));
      if (exC) {
        if (l.situacao !== 'duplicada') A('Cliente já cadastrado: a unidade será incluída nele.');
        if (exC.vinculo !== d.vinculo || (exC.tipoCliente || '') !== (d.tipoCliente || '')) A(`Classificação diverge do cadastro (${exC.vinculo}${exC.tipoCliente ? ' · ' + exC.tipoCliente : ''}); o cadastro do cliente não será alterado.`);
        if (l.situacao !== 'duplicada' && DB.unidades.some(u => u.clienteId === exC.id && norm(u.nome) === norm(d.unidade))) A('Já existe unidade com este nome neste cliente (CNPJ diferente).');
      } else {
        const k = norm(d.cliente), prev = clientesArq[k];
        if (prev && (prev.vinculo !== d.vinculo || prev.tipoCliente !== d.tipoCliente || prev.vinculoOutro !== d.vinculoOutro)) E(`Classificação diferente da linha ${prev.linha} para o mesmo cliente.`);
        else if (!prev && !l.erros.length) clientesArq[k] = { ...d, linha: l.linha };
      }
    }
    if (l.erros.length) { l.situacao = 'erro'; l.acao = 'ignorar'; }
  });
  ui.importacao = { arquivo: file.name, linhas };
  render();
}
function previaImportacao() {
  const L = ui.importacao.linhas;
  const n = { nova: L.filter(l => l.situacao === 'nova').length, dup: L.filter(l => l.situacao === 'duplicada').length, erro: L.filter(l => l.situacao === 'erro').length };
  const aplicar = L.filter(l => l.acao !== 'ignorar').length;
  const sit = l => l.situacao === 'erro' ? '<span class="badge" style="background:var(--err-bg);color:var(--err)">Erro</span>' : l.situacao === 'duplicada' ? '<span class="badge st-pendente">Duplicidade</span>' : '<span class="badge st-realizada">Nova</span>';
  return `<div class="panel"><div class="sec"><div class="sec-h"><h2>Prévia da importação</h2><span class="hint">${esc(ui.importacao.arquivo)}</span></div>
    <p>${L.length} linhas lidas: <b>${n.nova}</b> novas, <b>${n.dup}</b> com duplicidade e <b>${n.erro}</b> com erro.</p>
    <p class="hint" style="margin-top:4px">Linhas com erro não são importadas. Para duplicidades, escolha se o cadastro existente deve ser atualizado; por padrão, a linha é ignorada.</p></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th class="num">Linha</th><th>Situação</th><th>Cliente / unidade</th><th>CNPJ</th><th>Vínculo</th><th>Mensagens</th><th>O que fazer</th></tr></thead><tbody>
    ${L.map((l, i) => `<tr><td class="num">${l.linha}</td><td>${sit(l)}</td><td><b>${esc(l.d.cliente || '—')}</b><div class="l2">${esc(l.d.unidade || '—')}</div></td><td class="nowrap tab-nums">${esc(l.d.cnpj)}</td>
      <td>${esc(l.d.vinculo)}${l.d.tipoCliente ? ' · ' + esc(l.d.tipoCliente) : ''}${l.d.vinculoOutro ? `<div class="l2">${esc(l.d.vinculoOutro)}</div>` : ''}</td>
      <td class="small">${l.erros.map(m => `<div style="color:var(--err)">${esc(m)}</div>`).join('')}${l.avisos.map(m => `<div style="color:var(--warn)">${esc(m)}</div>`).join('')}${!l.erros.length && !l.avisos.length ? '<span class="muted">—</span>' : ''}</td>
      <td>${l.situacao === 'duplicada' ? `<select class="inp" style="height:30px;width:200px" data-imp="${i}" aria-label="Decisão para a linha ${l.linha}">${opts([['ignorar', 'Ignorar linha'], ['atualizar', 'Atualizar unidade existente']], l.acao, null)}</select>` : l.situacao === 'erro' ? '<span class="muted">Não será importada</span>' : 'Incluir'}</td></tr>`).join('')}
    </tbody></table></div>
    <div class="form-foot"><button class="btn" data-a="imp-cancelar">Cancelar importação</button><button class="btn btn-p" data-a="imp-confirmar" ${aplicar ? '' : 'disabled'}>Importar ${aplicar} ${aplicar === 1 ? 'linha' : 'linhas'}</button></div></div>`;
}
function confirmarImportacao() {
  let novasC = 0, novasU = 0, atual = 0;
  ui.importacao.linhas.filter(l => l.acao !== 'ignorar' && l.situacao !== 'erro').forEach(l => {
    const d = l.d, dadosU = { nome: d.unidade, cnpj: d.cnpj, endereco: d.endereco, contatoNome: d.contatoNome, contatoTel: d.contatoTel, contatoEmail: d.contatoEmail, gestorNome: d.gestorNome, gestorEmail: d.gestorEmail };
    if (l.situacao === 'duplicada' && l.acao === 'atualizar') { const u = uni(l.existe); if (u) { Object.assign(u, dadosU); atual++; } return; }
    let c = DB.clientes.find(x => norm(x.nome) === norm(d.cliente));
    if (!c) { c = ensureCli({ id: 'c' + Date.now().toString(36) + novasC, nome: d.cliente, vinculo: d.vinculo, vinculoOutro: d.vinculoOutro, tipoCliente: d.tipoCliente }); histCli(c, 'Cadastro', `Incluído pela importação ${ui.importacao.arquivo}.`); DB.clientes.push(c); novasC++; }
    DB.unidades.push({ id: 'u' + Date.now().toString(36) + novasU, clienteId: c.id, ...dadosU }); novasU++;
  });
  salvar(); ui.importacao = null;
  toast(`Importação concluída: ${novasC} cliente(s) e ${novasU} unidade(s) incluídos; ${atual} unidade(s) atualizada(s).`); render();
}

function dependentes(k) { const r = new Set([k]); let mud = true; while (mud) { mud = false; TODAS_PERMS.forEach(p => { if (!r.has(p) && PERM_DEPS[p].some(d => r.has(d))) { r.add(p); mud = true; } }); } return r; }
/* ---- src/7_eventos.js ---- */
/* ===================== Eventos ===================== */
const acoesClique = {
  'modal-fundo': (el, ev) => { if (ev.target === el) fecharModal(); },
  'modal-fechar': () => fecharModal(),
  'view': el => { ui.view = el.dataset.v; render(); },
  'atalho': el => { aplicarAtalho(el.dataset.v); render(); },
  'limpar-filtros': () => { ui.f = filtrosPadrao(); ui.pagina = 1; render(); },
  'pag': el => { ui.pagina += +el.dataset.v; renderResultados(); $('#resultados').scrollIntoView({ block: 'start' }); },
  'abrir': (el, ev) => { if (ev.target.closest('a')) return; ir('acao-' + el.dataset.id); },
  'cal-mes': el => { const v = +el.dataset.v, ref = ui.f.de || hojeSP(); const m = v === 0 ? inicioMes(ref) : addMeses(ref, v); ui.f.de = inicioMes(m); ui.f.ate = fimMes(m); ui.f.atalho = (m.slice(0, 7) === hojeSP().slice(0, 7)) ? 'mes' : ''; render(); },
  'ver-dia': el => { ui.f.de = ui.f.ate = el.dataset.v; ui.f.atalho = ''; ui.view = 'lista'; ui.pagina = 1; render(); },
  'exp-prog': () => exportarProgramacao(),
  'exp-completa': () => modalExportCompleta(),
  'exp-completa-ok': () => exportarCompleta(),
  'voltar': () => { if (ui.draftKey === 'novo') { ui.draft = null; ui.draftKey = null; } ui.editando = null; ui.encerrando = null; ir(ui.origem === 'pendencias' ? 'pendencias' : 'acoes'); },
  'editar': () => { ui.editando = rotaAtual().id; ui.encerrando = null; ui.draft = null; ui.draftKey = null; render(); window.scrollTo(0, 0); },
  'cancelar-edicao': () => { ui.editando = null; ui.draft = null; ui.draftKey = null; render(); },
  'reagendar': () => modalReagendar(byId(DB.acoes, rotaAtual().id)),
  'reagendar-ok': () => confirmarReagendar(),
  'cancelar': () => modalCancelar(byId(DB.acoes, rotaAtual().id)),
  'cancelar-ok': () => confirmarCancelar(),
  'prof-rem': el => { ui.draft.profissionais = ui.draft.profissionais.filter(x => x !== el.dataset.id); render(); },
  'enc-abrir': () => { const a = byId(DB.acoes, rotaAtual().id); ui.encerrando = a.id; ui.enc = encInicial(a); ui.editando = null; render(); $('#encBox')?.scrollIntoView({ block: 'start' }); $('#e_dataEfetiva')?.focus({ preventScroll: true }); },
  'enc-fechar': () => { ui.encerrando = null; ui.enc = null; render(); },
  'desp-add': () => { ui.enc.despesas.push({ tipo: '', profissionalId: '', descricao: '', valor: '' }); renderEnc(); $(`#d_${ui.enc.despesas.length - 1}_tipo`)?.focus(); },
  'desp-rem': el => { ui.enc.despesas.splice(+el.dataset.i, 1); renderEnc(); },
  'cad-tab': el => { ui.cadTab = el.dataset.v; ui.cadCliente = null; render(); },
  'cad-cli-abrir': el => { ui.cadCliente = el.dataset.id; render(); },
  'cad-cli-voltar': () => { ui.cadCliente = null; render(); },
  'cad-cli-novo': () => modalCliente(null),
  'cad-cli-editar': el => modalCliente(cli(el.dataset.id)),
  'cad-uni-novo': el => modalUnidade(null, el.dataset.id),
  'cad-uni-editar': el => modalUnidade(uni(el.dataset.id)),
  'cad-prof-novo': () => modalProf(null), 'cad-prof-editar': el => modalProf(prof(el.dataset.id)),
  'cad-cat-novo': () => modalCat(null), 'cad-cat-editar': el => modalCat(cat(el.dataset.id)),
  'cad-tipo-novo': () => modalTipo(null), 'cad-tipo-editar': el => modalTipo(tipoA(el.dataset.id)),
  'm-salvar': () => { if (modalSalvar && modalSalvar() !== false) { salvar(); fecharModal(); render(); } },
  'modelo': () => baixarModelo(),
  'importar': () => { if (!xlsxOk()) return toast('Importação indisponível: a biblioteca de planilhas não foi carregada nesta visualização.', 'err'); $('#impFile').value = ''; $('#impFile').click(); },
  'imp-cancelar': () => { ui.importacao = null; render(); },
  'imp-confirmar': () => confirmarImportacao(),
  'ind-limpar': () => { ui.ind = indPadrao(); render(); },
  'usr-abrir': (el, ev) => { if (ev.target.closest('a')) return; ir('usuario-' + el.dataset.id); },
};
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-a]'); if (!el) return;
  const f = acoesClique[el.dataset.a]; if (!f) return;
  if (el.tagName === 'BUTTON') ev.preventDefault();
  f(el, ev);
});
let tBusca;
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.dataset.f) {
    ui.f[t.dataset.f] = t.value; ui.pagina = 1;
    if (t.dataset.f === 'de' || t.dataset.f === 'ate') { ui.f.atalho = ''; $$('.quick .btn').forEach(b => b.classList.remove('on')); }
    if (t.tagName === 'INPUT') { clearTimeout(tBusca); tBusca = setTimeout(renderResultados, t.type === 'search' ? 200 : 0); }
    return;
  }
  if (t.dataset.k && t.tagName !== 'SELECT' && t.type !== 'radio' && ui.draft) { ui.draft[t.dataset.k] = t.value; if (t.dataset.k === 'link') aplicarCondicionais(); return; }
  if (t.dataset.ek && ui.enc) { ui.enc[t.dataset.ek] = t.value; return; }
  if (t.dataset.dk && ui.enc && t.tagName !== 'SELECT') { ui.enc.despesas[+t.dataset.i][t.dataset.dk] = t.value; if (t.dataset.dk === 'valor') totalDespesas(); return; }
  if (t.dataset.u && ui.userDraft) { ui.userDraft[t.dataset.u] = t.value; return; }
  if (t.id === 'cadQ') { ui.cadQ = t.value; clearTimeout(tBusca); tBusca = setTimeout(() => { const pos = t.selectionStart; render(); const n = $('#cadQ'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }, 250); }
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.dataset.f && t.tagName === 'SELECT') { ui.f[t.dataset.f] = t.value; ui.pagina = 1; renderResultados(); return; }
  if (t.dataset.k && (t.tagName === 'SELECT' || t.type === 'radio') && ui.draft) { aoMudarCampoAcao(t.dataset.k, t.value, t); return; }
  if (t.id === 'f_profAdd' && t.value && ui.draft) { ui.draft.profissionais.push(t.value); render(); $('#f_profAdd')?.focus(); return; }
  if (t.type === 'radio' && t.name.startsWith('e_') && ui.enc) {
    const k = t.name.slice(2), v = t.value === 'sim'; ui.enc[k] = v;
    if (k === 'houveGasto' && v && !ui.enc.despesas.length) ui.enc.despesas.push({ tipo: '', profissionalId: '', descricao: '', valor: '' });
    if (k === 'semCustoCliente' || k === 'houveGasto') { renderEnc(); $(`input[name=${t.name}][value=${t.value}]`)?.focus(); }
    return;
  }
  if (t.dataset.dk && t.tagName === 'SELECT' && ui.enc) { ui.enc.despesas[+t.dataset.i][t.dataset.dk] = t.value; return; }
  if (t.dataset.i && t.closest('#main') && ui.ind && t.id.startsWith('i_')) {
    ui.ind[t.dataset.i] = t.value;
    if (t.dataset.i === 'clienteId') ui.ind.unidadeId = '';
    if (t.dataset.i === 'vinculo' && t.value && t.value !== 'Consultoria') ui.ind.tipoCliente = '';
    if (t.dataset.i === 'tipoCliente' && t.value) ui.ind.vinculo = 'Consultoria';
    const id = t.id; render(); $('#' + id)?.focus(); return;
  }
  if (t.id === 'impFile') { importarArquivo(t.files[0]); return; }
  if (t.dataset.imp != null && ui.importacao) { ui.importacao.linhas[+t.dataset.imp].acao = t.value; const y = window.scrollY; render(); window.scrollTo(0, y); return; }
  if (t.dataset.perm && ui.userDraft) {
    const u = ui.userDraft, k = t.dataset.perm;
    if (t.checked) { if (!u.perms.includes(k)) u.perms.push(k); }
    else { const rem = dependentes(k); const tirados = u.perms.filter(p => rem.has(p) && p !== k); u.perms = u.perms.filter(p => !rem.has(p)); if (tirados.length) toast('Também desmarcado: ' + tirados.map(p => PERM_LABEL[p]).join(', ') + '.', 'warn'); }
    const y = window.scrollY; render(); window.scrollTo(0, y); $(`[data-perm="${k}"]`)?.focus({ preventScroll: true }); return;
  }
  if (t.name === 'u_perfil' && ui.userDraft) { ui.userDraft.perfil = t.value; const y = window.scrollY; render(); window.scrollTo(0, y); return; }
  if (t.id === 'u_ativo' && ui.userDraft) { ui.userDraft.ativo = t.checked; return; }
  if (t.id === 'm_vinculo') { const s = (id, v) => { const w = $('#w_' + id); if (w) w.hidden = !v; }; s('m_tipoCliente', t.value === 'Consultoria'); s('m_vinculoOutro', t.value === 'Outros'); }
});
document.addEventListener('submit', ev => {
  ev.preventDefault();
  if (ev.target.id === 'formAcao') salvarAcao();
  if (ev.target.id === 'formEnc') salvarEnc();
  if (ev.target.id === 'formUsuario') salvarUsuario();
});
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && $('#modalRoot').innerHTML) fecharModal(); });
window.addEventListener('hashchange', () => { const r = rotaAtual(); if (r.page !== 'usuario' && r.page !== 'pessoa') { ui.userDraft = null; ui.userDraftKey = null; } if (r.page !== 'nova' && r.page !== 'acao') { ui.editando = null; } fecharModal(); render(); window.scrollTo(0, 0); });

/* ---- src/8_lista_eventos.js ---- */
/* ===================== Eventos da listagem (barra compacta, painel de filtros, menus) ===================== */
function limparAdic(f) { FILTROS_ADIC.forEach(([k]) => f[k] = ''); }
function sairPendencias() { if (ui.f.pend && ui.f.prevPer) Object.assign(ui.f, ui.f.prevPer); ui.f.pend = false; ui.f.prevPer = null; }
function fecharDrawer() { ui.drawer = false; ui.fDraft = null; $('.drawer-ov')?.remove(); $('#drawer')?.remove(); $('#btnFiltros')?.focus(); }
Object.assign(acoesClique, {
  'exp-menu': el => { const m = $('#menuExp'), abrir = m.hidden; fecharMenus(); m.hidden = !abrir; el.setAttribute('aria-expanded', String(abrir)); if (abrir) m.querySelector('button')?.focus(); },
  'exp-prog': () => { fecharMenus(); exportarProgramacao(); },
  'exp-completa': () => { fecharMenus(); modalExportCompleta(); },
  'atalho': el => { aplicarAtalho(el.dataset.v); fecharMenus(); renderResultados(); },
  'per-custom': el => {
    const p = $('#perPop'), abrir = p.hidden; fecharMenus();
    if (!abrir) return;
    $('#p_de').value = ui.f.de || ''; $('#p_ate').value = ui.f.ate || ''; mostrarErros({}, p);
    p.hidden = false; el.setAttribute('aria-expanded', 'true'); $('#p_de').focus();
  },
  'per-cancelar': () => { fecharMenus(); $('[data-a=per-custom]')?.focus(); },
  'per-aplicar': () => {
    const de = $('#p_de').value, ate = $('#p_ate').value, e = {};
    if (!de && !ate) e.p_de = 'Informe ao menos uma das datas.';
    if (de && ate && de > ate) e.p_ate = 'A data final deve ser igual ou posterior à inicial.';
    if (mostrarErros(e, $('#perPop'))) return;
    sairPendencias(); ui.f.de = de; ui.f.ate = ate; ui.f.atalho = 'custom'; ui.pagina = 1;
    fecharMenus(); renderResultados(); $('[data-a=per-custom]')?.focus();
  },
  'filtros-abrir': () => { fecharMenus(); ui.fDraft = {}; FILTROS_ADIC.forEach(([k]) => ui.fDraft[k] = ui.f[k] || ''); ui.drawer = true; const y = window.scrollY; render(); window.scrollTo(0, y); },
  'filtros-fechar': () => fecharDrawer(),
  'filtros-limpar': () => { limparAdic(ui.fDraft); renderDrawer('d_clienteId'); },
  'filtros-aplicar': () => {
    const d = ui.fDraft;
    if (d.vinculo !== 'Consultoria') d.tipoCliente = '';
    if (d.unidadeId && uni(d.unidadeId)?.clienteId !== d.clienteId) d.unidadeId = '';
    Object.assign(ui.f, d); ui.pagina = 1; fecharDrawer(); renderResultados();
  },
  'chip-rem': el => { const k = el.dataset.k; ui.f[k] = ''; if (k === 'clienteId') ui.f.unidadeId = ''; if (k === 'vinculo') ui.f.tipoCliente = ''; ui.pagina = 1; renderResultados(); ($('[data-a=chip-rem]') || $('#btnFiltros'))?.focus(); },
  'adic-limpar': () => { limparAdic(ui.f); ui.pagina = 1; renderResultados(); $('#btnFiltros')?.focus(); },
  'status': el => { ui.f.status = el.dataset.v && ui.f.status === el.dataset.v ? '' : el.dataset.v; ui.pagina = 1; renderResultados(); ($(`.sc[data-v="${el.dataset.v}"]`) || $('.sc'))?.focus(); },
  'pend-ver': () => { ui.f.prevPer = { de: ui.f.de, ate: ui.f.ate, atalho: ui.f.atalho }; ui.f.de = ''; ui.f.ate = ''; ui.f.atalho = 'todos'; ui.f.pend = true; ui.f.status = ''; ui.pagina = 1; renderResultados(); $('[data-a=pend-rem]')?.focus(); },
  'pend-rem': () => { sairPendencias(); ui.pagina = 1; renderResultados(); },
  'limpar-filtros': () => { ui.f.q = ''; limparAdic(ui.f); ui.f.status = ''; sairPendencias(); ui.pagina = 1; render(); },
  'cal-mes': el => { const v = +el.dataset.v, ref = ui.f.de || ui.f.ate || hojeSP(); const m = v === 0 ? inicioMes(ref) : addMeses(ref, v); sairPendencias(); ui.f.de = inicioMes(m); ui.f.ate = fimMes(m); ui.f.atalho = (m.slice(0, 7) === hojeSP().slice(0, 7)) ? 'mes' : 'custom'; renderResultados(); },
  'ver-dia': el => { sairPendencias(); ui.f.de = ui.f.ate = el.dataset.v; ui.f.atalho = 'custom'; ui.view = 'lista'; ui.pagina = 1; render(); },
  'pop-prof': el => {
    const aberto = el.getAttribute('aria-expanded') === 'true'; fecharMenus(); if (aberto) return;
    const a = byId(DB.acoes, el.dataset.id); if (!a) return;
    const r = el.getBoundingClientRect(), pop = document.createElement('div');
    pop.className = 'pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Profissionais e prestadores');
    pop.innerHTML = `<div class="small muted" style="margin-bottom:4px">Profissionais e prestadores</div><ul>${a.profissionais.map(id => { const p = prof(id); return `<li>${esc(p?.nome)} <span class="muted small">· ${TIPO_PROF_C[p?.tipo] || ''}</span></li>`; }).join('')}</ul>`;
    document.body.appendChild(pop);
    const w = pop.offsetWidth, left = Math.max(8, Math.min(r.left + window.scrollX, window.scrollX + document.documentElement.clientWidth - w - 8));
    pop.style.left = left + 'px'; pop.style.top = (r.bottom + window.scrollY + 4) + 'px';
    el.setAttribute('aria-expanded', 'true');
  },
});
document.addEventListener('click', ev => {
  if (!ev.target.closest('.menu-wrap, .per-wrap, .pop, .more')) fecharMenus();
}, true);
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.dataset.fd && ui.fDraft) {
    ui.fDraft[t.dataset.fd] = t.value;
    if (t.dataset.fd === 'clienteId') ui.fDraft.unidadeId = '';
    if (t.dataset.fd === 'vinculo' && t.value !== 'Consultoria') ui.fDraft.tipoCliente = '';
    renderDrawer(t.id);
  }
});
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') {
    if ($('.menu:not([hidden]), .per-pop:not([hidden]), .pop')) { const b = $('[aria-expanded="true"]'); fecharMenus(); b && b.focus(); return; }
    if (ui.drawer && !$('#modalRoot').innerHTML) { fecharDrawer(); return; }
  }
  if (ev.key === 'Tab' && ui.drawer && $('#drawer')) {
    const f = $$('#drawer button, #drawer select:not([disabled]), #drawer input').filter(e => e.offsetParent);
    if (!f.length) return;
    if (ev.shiftKey && document.activeElement === f[0]) { ev.preventDefault(); f[f.length - 1].focus(); }
    else if (!ev.shiftKey && document.activeElement === f[f.length - 1]) { ev.preventDefault(); f[0].focus(); }
    else if (!$('#drawer').contains(document.activeElement)) { ev.preventDefault(); f[0].focus(); }
  }
  if (ev.key === 'Enter' && ev.target.closest && ev.target.closest('#perPop') && ev.target.tagName === 'INPUT') { ev.preventDefault(); acoesClique['per-aplicar'](); }
});
window.addEventListener('hashchange', () => { ui.drawer = false; ui.fDraft = null; $('.drawer-ov')?.remove(); $('#drawer')?.remove(); $$('.pop').forEach(p => p.remove()); });
window.addEventListener('resize', () => $$('.pop').forEach(p => p.remove()));
/* ---- src/9_pend.js ---- */
/* ===================== Central de Pendências ===================== */
function pfPadrao() { const p = { q: '', per: 'todos', de: '', ate: '', tipoPend: '' }; FILTROS_ADIC.forEach(([k]) => p[k] = ''); return p; }
const PER_PEND = [['todos', 'Todo o período'], ['semana', 'Esta semana'], ['proxima', 'Próxima semana'], ['mes', 'Este mês'], ['custom', 'Personalizado']];
function periodoPend(per) {
  const h = hojeSP(), s = inicioSemana(h);
  if (per === 'semana') return [s, addDias(s, 6)];
  if (per === 'proxima') return [addDias(s, 7), addDias(s, 13)];
  if (per === 'mes') return [inicioMes(h), fimMes(h)];
  return ['', ''];
}
function prioridadePend(a) { if (a.status === 'realizada') return 5; if (pendente(a)) return 1; if (linkUrgente(a)) return 2; return a.data === hojeSP() ? 3 : 4; }
function relDias(s) {
  const d = Math.round((d2u(s) - d2u(hojeSP())) / 864e5);
  if (d === 0) return 'Hoje'; if (d === 1) return 'Amanhã'; if (d > 1) return `Em ${d} dias`;
  return `Há ${-d} ${d === -1 ? 'dia' : 'dias'}`;
}
function filtrarPend(pf) {
  return filtrarAcoes({ ...pf, status: '', pend: false })
    .filter(a => { const ps = pendenciasAcao(a); return ps.length && (!pf.tipoPend || ps.includes(pf.tipoPend)); })
    .sort((a, b) => prioridadePend(a) - prioridadePend(b) || (a.data + a.inicio).localeCompare(b.data + b.inicio));
}
function paginaPendencias() {
  const tabs = abasPendencias(); if (!tabs.some(t => t[0] === ui.pendTab)) ui.pendTab = tabs[0]?.[0];
  if (ui.pendTab !== 'acoes') return paginaPendOutros(tabs);
  if (!ui.pf) ui.pf = pfPadrao();
  const pf = ui.pf;
  return `
  <div class="ah-head"><div style="min-width:0"><h1 class="pg-t">Pendências</h1><p class="pc-sum" id="pcSum" aria-live="polite"></p></div></div>
  ${tabsPend(tabs)}
  <section class="pq" aria-label="Filtros das pendências">
    <div class="search"><label for="pq_q" class="sr">Pesquisar por cliente, unidade ou número do chamado</label>${IC_BUSCA}
      <input type="search" class="inp" id="pq_q" data-pq="q" value="${esc(pf.q)}" placeholder="Buscar cliente ou chamado" autocomplete="off"></div>
    <div class="fld" style="width:170px"><label for="pq_per">Período</label><select class="inp" id="pq_per" data-pq="per">${opts(PER_PEND, pf.per, null)}</select></div>
    ${pf.per === 'custom' ? `<div class="fld" style="width:150px"><label for="pq_de">Data inicial</label><input type="date" class="inp" id="pq_de" data-pq="de" value="${pf.de}"></div>
      <div class="fld" style="width:150px"><label for="pq_ate">Data final</label><input type="date" class="inp" id="pq_ate" data-pq="ate" value="${pf.ate}"></div>` : ''}
    <div class="fld" style="width:210px"><label for="pq_cli">Cliente</label><select class="inp" id="pq_cli" data-pq="clienteId">${opts(DB.clientes.slice().sort((a, b) => a.nome.localeCompare(b.nome)).map(c => [c.id, c.nome]), pf.clienteId, 'Todos')}</select></div>
    <div class="fld" style="width:240px"><label for="pq_tipo">Tipo de pendência</label><select class="inp" id="pq_tipo" data-pq="tipoPend">${opts(Object.entries(PEND), pf.tipoPend, 'Todas')}</select></div>
    <button class="btn btn-g" data-a="pq-limpar">Limpar filtros</button>
  </section>
  <div id="pqChips"></div>
  <div id="pcCorpo"></div>`;
}
posRender.pendencias = () => { if (ui.pendTab === 'acoes') renderPendCorpo(); };
function renderPendCorpo() {
  if (!$('#pcCorpo')) return;
  const pf = ui.pf;
  if (pf.per === 'custom' && pf.de && pf.ate && pf.de > pf.ate) { $('#pcSum').textContent = ''; $('#pcCorpo').innerHTML = `<div class="panel empty" style="margin-top:16px"><b>Período inválido.</b>A data final deve ser igual ou posterior à inicial.</div>`; return; }
  const lista = filtrarPend(pf);
  const nInfo = lista.reduce((s, a) => s + pendenciasAcao(a).filter(k => !pf.tipoPend || k === pf.tipoPend).length, 0);
  $('#pcSum').textContent = `${lista.length} ${lista.length === 1 ? 'ação com pendências' : 'ações com pendências'} · ${nInfo} ${nInfo === 1 ? 'informação a completar' : 'informações a completar'}`;
  // Etiquetas dos filtros ativos (inclui os recebidos da tela Ações de Saúde)
  const chips = [];
  if (pf.q) chips.push(['q', `Busca: ${pf.q}`]);
  if (pf.per !== 'todos') chips.push(['per', `Período: ${pf.per === 'custom' ? textoPeriodo(pf) : PER_PEND.find(x => x[0] === pf.per)[1]}`]);
  FILTROS_ADIC.forEach(([k, t]) => { if (pf[k]) chips.push([k, `${t}: ${rotuloFiltro(k, pf[k])}`]); });
  if (pf.tipoPend) chips.push(['tipoPend', `Pendência: ${PEND[pf.tipoPend]}`]);
  $('#pqChips').innerHTML = chips.length ? `<div class="chipsbar" aria-label="Filtros ativos">${chips.map(([k, t]) => `<span class="fchip"><span title="${esc(t)}">${esc(t)}</span><button data-a="pq-rem" data-k="${k}" aria-label="Remover filtro ${esc(t)}">×</button></span>`).join('')}</div>` : '';
  if (!lista.length) {
    const algum = acoesComPendencia().length;
    $('#pcCorpo').innerHTML = `<div class="panel empty" style="margin-top:16px">${chips.length && algum
      ? `<b>Nenhuma pendência para estes filtros.</b>Existem ${algum} ${algum === 1 ? 'ação com pendências' : 'ações com pendências'} fora desta consulta.<div style="margin-top:10px"><button class="btn" data-a="pq-limpar">Limpar filtros</button></div>`
      : '<b>Nenhuma pendência aberta.</b>Todas as ações têm as informações necessárias.'}</div>`;
    return;
  }
  const grupos = [[1, 'Realização não atualizada'], [2, 'Urgentes: link a 7 dias ou menos do evento'], [3, 'Hoje'], [4, 'Próximas ações'], [5, 'Realizadas com pendências']];
  $('#pcCorpo').innerHTML = grupos.map(([g, t]) => {
    const itens = lista.filter(a => prioridadePend(a) === g);
    if (!itens.length) return '';
    return `<section class="pc-group" aria-labelledby="pg${g}"><h2 id="pg${g}">${t} <span class="n">${itens.length}</span></h2><div class="pc-grid">${itens.map(cartaoPend).join('')}</div></section>`;
  }).join('');
}
function cartaoPend(a) {
  const g = prioridadePend(a), ks = pendenciasAcao(a), c = cli(a.clienteId), u = uni(a.unidadeId);
  const cls = { 1: 'atrasada', 2: 'atrasada', 3: 'hoje', 4: 'futura', 5: 'realizada' }[g];
  const pri = { 1: 'Atrasada', 2: 'Urgente', 3: 'Hoje', 4: 'Programada', 5: 'Realizada' }[g];
  const ref = g === 5 ? dataRef(a) : a.data;
  const resolv = ks.filter(podeResolver);
  const editaParcial = resolv.length && resolv.length < ks.length;
  return `<article class="pc ${cls}" aria-label="${esc(`${c?.nome}, ${tipoA(a.tipoAcaoId)?.nome}, ${ks.length} ${ks.length === 1 ? 'pendência' : 'pendências'}`)}">
    <div class="pc-h"><span class="pri">${g <= 2 ? IC_ALERTA : ''}${pri}</span><span>${relDias(ref)}</span></div>
    <div class="pc-b">
      <div class="pc-dt">${fmtDataDia(ref)} · ${g === 5 ? 'realizada' : `${a.inicio}–${a.fim}`}</div>
      <div class="pc-cli">${esc(c?.nome)} <span class="pc-uni">— ${esc(u?.nome)}</span></div>
      <div class="pc-acao">${esc(tipoA(a.tipoAcaoId)?.nome || '—')}</div>
      <div class="pc-meta">${MODALIDADES[a.modalidade]} · ${STATUS[a.status]} · ${esc(a.chamado)}</div>
      <ul class="pc-list" aria-label="O que falta">${ks.map(k => `<li class="${k === 'realizacao' || (k === 'link' && linkUrgente(a)) ? 'crit' : ''}">${esc(textoPend(a, k))}${editaParcial && !podeResolver(k) ? ' <span class="np">(sem permissão para completar)</span>' : ''}</li>`).join('')}</ul>
    </div>
    <div class="pc-f">
      ${resolv.length ? `<button class="btn btn-g btn-sm" data-a="pq-ver" data-id="${a.id}">Ver ação</button><button class="btn btn-p btn-sm" data-a="completar" data-id="${a.id}">Completar dados</button>`
        : `<span class="small muted">Sem permissão para editar</span><button class="btn btn-sm" data-a="pq-ver" data-id="${a.id}">Ver ação</button>`}
    </div>
  </article>`;
}
function completarDados(id) {
  const a = byId(DB.acoes, id); if (!a) return;
  const ks = pendenciasAcao(a).filter(podeResolver);
  if (!ks.length) { ir('acao-' + id); return; }
  const k = ks[0];
  ui.focoPend = k;
  if (k === 'pagamento') { abrirPagamento(id); ui.enc = null; ui.draft = null; ui.draftKey = null; }
  else if (k === 'realizacao' || k === 'participantes') { ui.encerrando = id; ui.enc = encInicial(a); ui.editando = null; ui.pagEdit = null; ui.draft = null; ui.draftKey = null; }
  else { ui.editando = id; ui.draft = null; ui.draftKey = null; ui.encerrando = null; ui.enc = null; ui.pagEdit = null; }
  ir('acao-' + id);
}
function retornoAposSalvar(id) {
  const a = byId(DB.acoes, id), rest = a ? pendenciasAcao(a).length : 0;
  if (ui.origem === 'pendencias') {
    toast(rest ? `Dados salvos. Esta ação ainda tem ${rest} ${rest === 1 ? 'pendência' : 'pendências'}.` : 'Dados salvos. Todas as pendências desta ação foram resolvidas.');
    ir('pendencias'); return true;
  }
  return false;
}
Object.assign(acoesClique, {
  'nav-toggle': () => { ui.navAberta = !ui.navAberta; $('#side').classList.toggle('open', ui.navAberta); $('#sideOv').classList.toggle('open', ui.navAberta); $('#navToggle').setAttribute('aria-expanded', String(ui.navAberta)); if (ui.navAberta) $('#nav a')?.focus(); },
  'user-menu': el => { const m = $('#userMenu'), abrir = m.hidden; fecharMenus(); m.hidden = !abrir; el.setAttribute('aria-expanded', String(abrir)); if (abrir) $('#userMenu button')?.focus(); },
  'ir-pend': () => {
    const f = ui.f, p = pfPadrao();
    p.q = f.q; FILTROS_ADIC.forEach(([k]) => p[k] = f[k] || '');
    if (['semana', 'proxima', 'mes'].includes(f.atalho)) p.per = f.atalho;
    else if (f.de || f.ate) { p.per = 'custom'; p.de = f.de; p.ate = f.ate; }
    [p.de, p.ate] = p.per === 'custom' ? [p.de, p.ate] : periodoPend(p.per);
    ui.pf = p; ir('pendencias');
  },
  'pq-limpar': () => { ui.pf = pfPadrao(); render(); },
  'pq-rem': el => {
    const k = el.dataset.k, pf = ui.pf;
    if (k === 'per') { pf.per = 'todos'; pf.de = pf.ate = ''; } else pf[k] = '';
    if (k === 'clienteId') pf.unidadeId = ''; if (k === 'vinculo') pf.tipoCliente = '';
    const foco = document.activeElement?.id; render(); foco && $('#' + foco)?.focus();
  },
  'pq-ver': el => { ui.editando = null; ui.encerrando = null; ir('acao-' + el.dataset.id); },
  'completar': el => completarDados(el.dataset.id),
});
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.dataset.pq === 'q' && ui.pf) { ui.pf.q = t.value; clearTimeout(tBusca); tBusca = setTimeout(renderPendCorpo, 200); }
});
document.addEventListener('change', ev => {
  const t = ev.target, k = t.dataset.pq; if (!k || !ui.pf || k === 'q') return;
  const pf = ui.pf; pf[k] = t.value;
  if (k === 'per') { if (t.value !== 'custom') [pf.de, pf.ate] = periodoPend(t.value); else { pf.de = pf.de || ''; pf.ate = pf.ate || ''; } }
  if (k === 'clienteId') pf.unidadeId = '';
  const id = t.id; render(); $('#' + id)?.focus();
});
window.addEventListener('hashchange', () => { ui.navAberta = false; $('#nav')?.classList.remove('open'); $('#navToggle')?.setAttribute('aria-expanded', 'false'); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && ui.navAberta) { ui.navAberta = false; $('#nav').classList.remove('open'); $('#navToggle').setAttribute('aria-expanded', 'false'); $('#navToggle').focus(); } });
/* ---- src/9b_pag_eventos.js ---- */
/* ===================== Eventos: situação e pagamento ===================== */
Object.assign(acoesClique, {
  'mudar-status': el => mudarStatus(rotaAtual().id, el.dataset.v),
  'pag-editar': () => { abrirPagamento(rotaAtual().id); render(); $('#formPag')?.scrollIntoView({ block: 'start' }); $('#formPag input')?.focus({ preventScroll: true }); },
  'pag-fechar': () => { ui.pagEdit = null; ui.pagDraft = null; render(); },
});
document.addEventListener('change', ev => {
  const t = ev.target; if (!t.dataset.pg || !ui.pagDraft) return;
  const g = ui.pagDraft[+t.dataset.i]; g[t.dataset.pg] = t.value;
  const a = byId(DB.acoes, ui.pagEdit), i = +t.dataset.i;
  const w = $(`#w_pg_${i}_nf`); if (w) w.hidden = g.forma !== 'NF';
  const pv = $(`#pg_${i}_prev`); if (pv) pv.innerHTML = previstoTxt(a, g);
});
document.addEventListener('input', ev => { const t = ev.target; if (t.dataset.pg && ui.pagDraft && t.type !== 'radio') { ui.pagDraft[+t.dataset.i][t.dataset.pg] = t.value; } });
document.addEventListener('submit', ev => { if (ev.target.id === 'formPag') { ev.preventDefault(); salvarPagamento(); } });
/* ---- src/10_csat.js ---- */
/* ===================== Avaliações / CSAT (importação do Mast Digital — pivot BI) ===================== */
const CSAT_PUB = { rh: 'RH', esp: 'Espectadores' };
const CSAT_ORIENT = 'No Mast Digital, abra a pesquisa e clique em ‘Exportar (pivot BI)’. Importe o Excel gerado sem alterar os cabeçalhos.';
const CSAT_LOCAL = 'Sem banco compartilhado: avaliações, lotes, vínculos e exclusões ficam salvos somente neste navegador. Outra pessoa não verá estas importações e, se importar o mesmo arquivo no navegador dela, terá uma base separada. Neste protótipo, defina uma única pessoa responsável por importar cada pesquisa.';
const normCab = s => norm(s).replace(/[?¿!.,;:()"'“”‘’]/g, ' ').replace(/\s+/g, ' ').trim();
/* [chave, rótulo, cabeçalhos aceitos (normalizados), obrigatório, é pergunta] */
const CSAT_CAMPOS = [
  ['respostaId', 'resposta_id', ['resposta_id', 'resposta id'], true, false],
  ['email', 'email', ['email', 'e-mail'], false, false],
  ['respondidoEm', 'respondido_em', ['respondido_em', 'respondido em'], false, false],
  ['empresa', 'Qual sua empresa ?', ['qual sua empresa'], true, true],
  ['dataEvento', 'Qual a data do evento realizado?', ['qual a data do evento realizado'], true, true],
  ['nota', 'Como você avalia este evento?', ['como voce avalia este evento'], true, true],
  ['motivo', 'Qual o motivo desta nota?', ['qual o motivo desta nota'], false, true],
  ['acao', 'Qual ação realizada?', ['qual acao realizada'], true, true],
  ['recomendacao', 'Qual a chance de você recomendar esta ação de saúde?', ['qual a chance de voce recomendar esta acao de saude'], false, true],
];
/* Colunas reconhecidas e deliberadamente NÃO importadas (dados pessoais ou técnicos). */
const CSAT_IGNORADAS = h => ['documento', 'ip', 'endereco ip', 'navegador', 'user agent', 'useragent', 'browser', 'dispositivo'].includes(normCab(h)) || /^ip\b|navegador|user ?agent|browser/.test(normCab(h));
const pad = (n, k) => String(n).padStart(k, '0');
const mascEmail = e => { e = String(e || '').trim(); if (!e.includes('@')) return ''; const [u, d] = e.split('@'); return (u.slice(0, 2) || '') + '***@' + d.toLowerCase(); };
function hashTxt(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(16); }
const fmtMedia = v => v == null ? 'Sem avaliações' : v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtPct2 = (a, b) => b ? (a / b * 100).toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + '%' : '—';

/* ----- Interpretação de valores ----- */
function parseNotaCsat(v) {
  if (v == null || String(v).trim() === '') return { status: 'vazia', valor: null, txt: '' };
  const txt = String(v).trim(), s = txt.replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return { status: 'invalida', valor: null, txt, motivo: 'nota não numérica' };
  const n = Number(s);
  if (!Number.isInteger(n) || n < 1 || n > 5) return { status: 'invalida', valor: n, txt, motivo: `nota ${txt} fora da escala 1 a 5` };
  return { status: 'valida', valor: n, txt };
}
function parseNumLivre(v) { if (v == null || String(v).trim() === '') return { valor: null, txt: '' }; const txt = String(v).trim(), s = txt.replace(',', '.'); return { valor: /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : null, txt }; }
function dataValida(y, m, d) { const t = Date.UTC(y, m - 1, d); const x = new Date(t); return x.getUTCFullYear() === y && x.getUTCMonth() === m - 1 && x.getUTCDate() === d ? u2d(t) : ''; }
/* Datas: célula de data do Excel (número de série) ou texto AAAA-MM-DD [hh:mm[:ss]] ou DD/MM/AAAA [hh:mm] (convenção brasileira). */
function parseDataCsat(v) {
  if (v == null || String(v).trim() === '') return { status: 'vazia', data: '', hora: '', txt: '' };
  if (typeof v === 'number') {
    if (v < 20000 || v > 80000) return { status: 'invalida', data: '', hora: '', txt: String(v) };
    const ms = Math.round((v - 25569) * 864e5), d = new Date(ms);
    const hora = v % 1 ? `${pad(d.getUTCHours(), 2)}:${pad(d.getUTCMinutes(), 2)}` : '';
    return { status: 'ok', data: u2d(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())), hora, txt: 'célula de data do Excel' };
  }
  const t = String(v).trim(); let m;
  if ((m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?)?$/))) { const d = dataValida(+m[1], +m[2], +m[3]); return d ? { status: 'ok', data: d, hora: m[4] ? `${pad(m[4], 2)}:${m[5]}` : '', txt: t } : { status: 'invalida', data: '', hora: '', txt: t }; }
  if ((m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?: (\d{1,2}):(\d{2})(?::\d{2})?)?$/))) { const d = dataValida(+m[3], +m[2], +m[1]); return d ? { status: 'ok', data: d, hora: m[4] ? `${pad(m[4], 2)}:${m[5]}` : '', txt: t } : { status: 'invalida', data: '', hora: '', txt: t }; }
  if (/^\d{1,2}\/\d{1,2}\/\d{2}$/.test(t)) return { status: 'ambigua', data: '', hora: '', txt: t };
  return { status: 'invalida', data: '', hora: '', txt: t };
}
const ehTeste = emp => /(^|\s)test(e|es|s)?(\s|$)/.test(norm(emp));

/* ----- Leitura e reconhecimento do arquivo ----- */
function lerPlanilhaCsat(buf) {
  const wb = XLSX.read(buf, { type: 'array' });
  const aba = wb.SheetNames.find(n => normCab(n) === 'pivot') || wb.SheetNames[0];
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[aba], { header: 1, raw: true, defval: '', blankrows: false });
  return { aba, cab: (rows[0] || []).map(h => String(h ?? '').trim()), linhas: rows.slice(1).filter(r => r.some(c => String(c ?? '').trim() !== '')) };
}
function reconhecerCab(cab) {
  const map = {}, usados = new Set();
  cab.forEach((h, i) => { const n = normCab(h); const c = CSAT_CAMPOS.find(c => c[2].includes(n)); if (c && map[c[0]] == null) { map[c[0]] = i; usados.add(i); } });
  const ignoradas = cab.map((h, i) => i).filter(i => !usados.has(i) && CSAT_IGNORADAS(cab[i]));
  const desconhecidas = cab.map((h, i) => i).filter(i => !usados.has(i) && !ignoradas.includes(i) && String(cab[i]).trim() !== '');
  const faltam = CSAT_CAMPOS.filter(c => c[3] && map[c[0]] == null).map(c => c[0]);
  const simples = map.nota == null && map.empresa == null && map.dataEvento == null; // exportação simples de respondentes
  return { map, ignoradas, desconhecidas, faltam, simples };
}

/* ----- Sugestão de vínculo (empresa + data do evento + tipo de ação; e-mail só como informação) ----- */
const STOP = new Set(['ltda', 'sa', 's/a', 'de', 'da', 'do', 'dos', 'das', 'e', 'empresa', 'grupo', 'brasil', 'me', 'eireli']);
const tokens = s => norm(s).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(t => t.length >= 3 && !STOP.has(t));
function simNome(a, b) { const A = new Set(tokens(a)), B = new Set(tokens(b)); if (!A.size || !B.size) return 0; let k = 0; A.forEach(t => { if (B.has(t)) k++; }); return k / Math.min(A.size, B.size); }
function tipoCompat(opcoes, a) {
  const alvo = norm(`${tipoA(a.tipoAcaoId)?.nome || ''} ${cat(a.categoriaId)?.nome || ''}`);
  const sin = { blitz: 'triagem', afericao: 'pressao', glicemia: 'glicemia', bioimpedancia: 'triagem', plantao: 'mental', psicologico: 'mental', campanhas: 'campanha', palestra: 'palestra', vacinacao: 'vacinacao' };
  return opcoes.some(o => tokens(o).some(t => alvo.includes(t) || (sin[t] && alvo.includes(sin[t]))));
}
function sugerirAcoes(d) {
  if (!d.dataEvento) return [];
  const empN = norm(d.empresa), mem = (DB.csatMapaEmpresas || {})[empN], dom = (d.emailMasc || '').split('@')[1];
  return DB.acoes.map(a => {
    const c = cli(a.clienteId); const mot = []; let s = 0;
    if (mem && a.clienteId === mem) { s += 3; mot.push('empresa memorizada'); }
    else { const sim = simNome(d.empresa, c?.nome); if (sim < 0.5) return null; s += 2 * sim; mot.push('nome da empresa parecido'); }
    const ref = a.status === 'realizada' ? dataRef(a) : a.data, dd = Math.abs(Math.round((d2u(ref) - d2u(d.dataEvento)) / 864e5));
    if (dd > 3) return null;
    s += dd === 0 ? 2 : dd === 1 ? 1 : 0.5; mot.push(dd === 0 ? 'mesma data' : `data a ${dd} dia(s)`);
    if (tipoCompat(d.acoes, a)) { s += 1; mot.push('tipo de ação compatível'); }
    if (dom && DB.unidades.some(u => u.clienteId === a.clienteId && String(u.contatoEmail || '').toLowerCase().endsWith('@' + dom))) mot.push('domínio do e-mail coincide (apenas auxiliar)');
    return { id: a.id, s, mot };
  }).filter(Boolean).sort((x, y) => y.s - x.s).slice(0, 4);
}

/* ----- Análise do arquivo (prévia, nada é gravado) ----- */
function analisarCsat(parsed, map, origemId) {
  const get = (r, k) => map[k] == null ? '' : r[map[k]];
  const vistos = {}, linhas = [];
  parsed.linhas.forEach((r, i) => {
    const idTxt = String(get(r, 'respostaId') ?? '').trim().replace(/\.0+$/, '');
    const nota = parseNotaCsat(get(r, 'nota')), dEv = parseDataCsat(get(r, 'dataEvento')), dResp = parseDataCsat(get(r, 'respondidoEm')), rec = parseNumLivre(get(r, 'recomendacao'));
    const acaoTxt = String(get(r, 'acao') ?? '').trim();
    const d = { empresa: String(get(r, 'empresa') ?? '').trim(), dataEventoTxt: dEv.txt, dataEvento: dEv.data, dataStatus: dEv.status,
      respondidoTxt: dResp.txt, respondidoEm: dResp.data, respondidoHora: dResp.hora, notaTxt: nota.txt, nota: nota.valor, notaStatus: nota.status, notaMotivo: nota.motivo || '',
      motivo: String(get(r, 'motivo') ?? '').trim(), acaoTxt, acoes: acaoTxt.split(';').map(x => x.trim()).filter(Boolean), recTxt: rec.txt, recomendacao: rec.valor, emailMasc: mascEmail(get(r, 'email')) };
    const hash = hashTxt(JSON.stringify([d.empresa, d.dataEventoTxt, d.notaTxt, d.motivo, d.acaoTxt, d.recTxt, d.respondidoTxt, d.emailMasc]));
    const L = { linha: i + 2, respostaId: idTxt, d, hash, problemas: [], teste: ehTeste(d.empresa), situacao: 'novo', existente: null, confirmaTeste: false };
    if (!idTxt) { L.situacao = 'semId'; L.problemas.push('Sem resposta_id: linha não pode ser importada'); }
    else if (vistos[idTxt]) { L.situacao = 'repetida'; L.problemas.push(`resposta_id repetido na linha ${vistos[idTxt]} do arquivo`); }
    else {
      vistos[idTxt] = L.linha;
      const ex = DB.csatRespostas.find(x => x.origemId === origemId && x.respostaId === idTxt);
      if (ex) { L.existente = ex.id; L.situacao = ex.hash === hash || (ex.conflito && ex.conflito.hash === hash) ? 'igual' : 'conflito'; }
      else { const outra = DB.csatRespostas.find(x => x.respostaId === idTxt && x.hash === hash && x.origemId !== origemId); if (outra) { L.situacao = 'outraOrigem'; L.existente = outra.id; } }
    }
    if (nota.status === 'vazia') L.problemas.push('Nota de satisfação vazia (ausência de avaliação, não zero)');
    if (nota.status === 'invalida') L.problemas.push(`Nota inválida: ${nota.motivo}`);
    if (dEv.status === 'vazia') L.problemas.push('Data do evento vazia');
    if (dEv.status === 'invalida') L.problemas.push(`Data do evento não reconhecida: “${dEv.txt}”`);
    if (dEv.status === 'ambigua') L.problemas.push(`Data do evento ambígua (ano com 2 dígitos): “${dEv.txt}”`);
    if (dEv.data && dResp.data && dEv.data > dResp.data) L.problemas.push('Data do evento posterior à data da resposta');
    if (d.acoes.length > 1) L.problemas.push(`Várias ações informadas (${d.acoes.length}): a ação principal será escolhida na vinculação`);
    L.sugestoes = L.situacao === 'novo' ? sugerirAcoes(d) : [];
    linhas.push(L);
  });
  return linhas;
}
function contagensCsat(L) {
  return { total: L.length, novos: L.filter(l => l.situacao === 'novo').length, iguais: L.filter(l => l.situacao === 'igual' || l.situacao === 'outraOrigem').length,
    conflitos: L.filter(l => l.situacao === 'conflito').length, problemas: L.filter(l => l.problemas.some(p => !p.startsWith('Várias'))).length,
    teste: L.filter(l => l.teste).length, semVinculo: L.filter(l => l.situacao === 'novo').length, comSugestao: L.filter(l => l.situacao === 'novo' && l.sugestoes.length).length,
    naoImportaveis: L.filter(l => l.situacao === 'semId' || l.situacao === 'repetida').length };
}

/* ----- Cálculo dos indicadores (sempre a partir das respostas individuais) ----- */
function csatPadrao() { const h = hojeSP(); const f = { mesDe: addMeses(h, -5).slice(0, 7), mesAte: h.slice(0, 7), publico: 'esp', base: 'oficial', filtrosAbertos: false }; ['clienteId', 'unidadeId', 'vinculo', 'tipoCliente', 'modalidade', 'categoriaId', 'tipoAcaoId', 'prof'].forEach(k => f[k] = ''); return f; }
function acaoNoFiltroCsat(a, f) {
  if (!a || a.status !== 'realizada') return false;
  const m = dataRef(a).slice(0, 7); if (f.mesDe && m < f.mesDe) return false; if (f.mesAte && m > f.mesAte) return false;
  if (f.clienteId && a.clienteId !== f.clienteId) return false; if (f.unidadeId && a.unidadeId !== f.unidadeId) return false;
  if (f.vinculo && a.vinculo !== f.vinculo) return false; if (f.tipoCliente && !(a.vinculo === 'Consultoria' && a.tipoCliente === f.tipoCliente)) return false;
  if (f.modalidade && a.modalidade !== f.modalidade) return false; if (f.categoriaId && a.categoriaId !== f.categoriaId) return false;
  if (f.tipoAcaoId && a.tipoAcaoId !== f.tipoAcaoId) return false; if (f.prof && !a.profissionais.includes(f.prof)) return false;
  return true;
}
const respValidaVinculada = r => !r.excluida && r.d.notaStatus === 'valida' && !!r.acaoId;
function calcCsat(f) {
  const flag = f.publico === 'rh' ? 'csatRH' : 'csatEspectadores';
  const validas = (DB.csatRespostas || []).filter(r => r.publico === f.publico && respValidaVinculada(r) && acaoNoFiltroCsat(byId(DB.acoes, r.acaoId), f));
  const n = validas.length, soma = validas.reduce((s, r) => s + r.d.nota, 0);
  const dist = [1, 2, 3, 4, 5].map(k => validas.filter(r => r.d.nota === k).length);
  const avaliadas = new Set(validas.map(r => r.acaoId));
  const base = DB.acoes.filter(a => acaoNoFiltroCsat(a, f) && a.realizacao && a.realizacao[flag] === true);
  const respondidas = base.filter(a => avaliadas.has(a.id)).length;
  const diverg = validas.filter(r => byId(DB.acoes, r.acaoId).realizacao?.[flag] !== true);
  return { n, soma, media: n ? soma / n : null, dist, satisfeitos: dist[3] + dist[4], avaliadas: avaliadas.size, base: base.length, respondidas, diverg, validas };
}
function pendentesCsat(pub) {
  const R = (DB.csatRespostas || []).filter(r => !pub || r.publico === pub);
  return { aguardando: R.filter(r => !r.acaoId && !r.excluida).length, conflito: R.filter(r => r.conflito).length, invalida: R.filter(r => r.d.notaStatus === 'invalida' && !r.excluida).length,
    vazia: R.filter(r => r.d.notaStatus === 'vazia' && !r.excluida).length, teste: R.filter(r => r.teste && !r.excluida).length, excluida: R.filter(r => r.excluida).length,
    naoRealizada: R.filter(r => r.acaoId && byId(DB.acoes, r.acaoId)?.status !== 'realizada').length, multipla: R.filter(r => r.d.acoes.length > 1 && !r.acaoPrincipalTxt && !r.excluida).length };
}

/* ----- Tela: Indicadores com abas ----- */
function paginaIndicadores() {
  const tabs = [['painel', 'Painel integrado']]; if (pode('ind_operacionais')) tabs.push(['oper', 'Ações — detalhamento mensal']); if (pode('csat_ver')) tabs.push(['csat', 'Avaliações / CSAT de Ações']);
  if (!tabs.some(t => t[0] === ui.indTab)) ui.indTab = tabs[0][0];
  return `<div class="ah-head"><div><h1 class="pg-t">Indicadores</h1></div></div>
    <div class="tabs" role="tablist">${tabs.map(([k, t]) => `<button role="tab" aria-selected="${ui.indTab === k}" class="${ui.indTab === k ? 'on' : ''}" data-a="ind-tab" data-v="${k}">${t}</button>`).join('')}</div>
    ${ui.indTab === 'painel' ? paginaPainelInd() : ui.indTab === 'oper' ? paginaIndOper() : paginaCsat()}`;
}
posRender.indicadores = () => { if (ui.indTab === 'oper') renderIndCorpo(); };

function paginaCsat() {
  if (!ui.csat) ui.csat = csatPadrao();
  if (!ui.csatView) ui.csatView = 'resumo';
  return subTabsCsat() + paginaCsatCorpo();
}
function paginaCsatCorpo() {
  if (ui.csatView === 'importar') return pode('csat_importar') ? telaImportarCsat() : semAcesso('Sem permissão para importar avaliações.');
  if (ui.csatView === 'revisao') return pode('csat_detalhe') ? telaRevisaoCsat() : semAcesso('Sem permissão para consultar avaliações detalhadas.');
  if (ui.csatView === 'lotes') return pode('csat_detalhe') ? telaLotesCsat() : semAcesso('Sem permissão para consultar o histórico de importações.');
  return telaResumoCsat();
}
const CSAT_FILTROS = [['clienteId', 'Cliente'], ['unidadeId', 'Unidade'], ['vinculo', 'Vínculo'], ['tipoCliente', 'Tipo de Cliente'], ['modalidade', 'Modalidade'], ['categoriaId', 'Categoria'], ['tipoAcaoId', 'Tipo de ação'], ['prof', 'Profissional']];
function rotCsatFiltro(k, v) { if (k === 'tipoAcaoId') return tipoA(v)?.nome; return rotuloFiltro(k, v); }
function telaResumoCsat() {
  const f = ui.csat, c = calcCsat(f), pend = pendentesCsat(f.publico), det = pode('csat_detalhe');
  const nf = CSAT_FILTROS.filter(([k]) => f[k]).length;
  const us = DB.unidades.filter(u => !f.clienteId || u.clienteId === f.clienteId);
  const acoesTop = `${pode('csat_exportar') ? `<button class="btn" data-a="csat-exportar">${IC.baixar}Exportar avaliações</button>` : ''}${pode('csat_importar') ? `<button class="btn btn-p" data-a="csat-importar">${IC.mais}Importar avaliações</button>` : ''}`;
  const retTxt = c.base ? `${fmtPct2(c.respondidas, c.base)}` : 'Não calculável';
  const retSub = c.base ? `${c.respondidas} de ${c.base} ${c.base === 1 ? 'ação' : 'ações'} com ${f.publico === 'rh' ? 'envio ao RH' : 'disponibilização aos espectadores'} registrado` : 'Nenhum envio registrado no período e filtros';
  return `
  <div class="tab-acts"><p class="sub">Satisfação a partir das respostas importadas do Mast Digital. Período pela data efetiva de realização da ação.</p><div class="actions">${acoesTop}</div></div>
  <p class="csat-local">${esc(CSAT_LOCAL)}</p>
  <section class="qbar" aria-label="Consulta de avaliações">
    <div class="fld f-date"><label for="cs_mesDe">Realização: de</label><input type="month" class="inp" id="cs_mesDe" data-cs="mesDe" value="${f.mesDe}"></div>
    <div class="fld f-date"><label for="cs_mesAte">até</label><input type="month" class="inp" id="cs_mesAte" data-cs="mesAte" value="${f.mesAte}"></div>
    <button class="btn" data-a="csat-filtros" aria-expanded="${!!f.filtrosAbertos}" aria-controls="csFiltros">${IC_FILTRO}Filtros${nf ? ` <span class="count-pill">${nf}</span>` : ''}</button>
    ${det ? `<div class="actions" style="margin-left:auto"><button class="btn btn-g" data-a="csat-view" data-v="revisao">Revisar registros</button><button class="btn btn-g" data-a="csat-view" data-v="lotes">Histórico de importações</button></div>` : ''}
  </section>
  <section class="panel csat-filtros" id="csFiltros" ${f.filtrosAbertos ? '' : 'hidden'}><div class="frow">
    <div class="fld f-sel"><label for="cs_clienteId">Cliente</label><select class="inp" id="cs_clienteId" data-cs="clienteId">${opts(DB.clientes.slice().sort((a, b) => a.nome.localeCompare(b.nome)).map(x => [x.id, x.nome]), f.clienteId, 'Todos')}</select></div>
    <div class="fld f-sel"><label for="cs_unidadeId">Unidade</label><select class="inp" id="cs_unidadeId" data-cs="unidadeId">${opts(us.map(u => [u.id, u.nome]), f.unidadeId, 'Todas')}</select></div>
    <div class="fld f-sel"><label for="cs_vinculo">Vínculo</label><select class="inp" id="cs_vinculo" data-cs="vinculo">${opts(VINCULOS, f.vinculo, 'Todos')}</select></div>
    ${f.vinculo === 'Consultoria' ? `<div class="fld f-sel"><label for="cs_tipoCliente">Tipo de Cliente</label><select class="inp" id="cs_tipoCliente" data-cs="tipoCliente">${opts(TIPOS_CLIENTE, f.tipoCliente, 'Todos')}</select></div>` : ''}
    <div class="fld f-sel"><label for="cs_modalidade">Modalidade</label><select class="inp" id="cs_modalidade" data-cs="modalidade">${opts(Object.entries(MODALIDADES), f.modalidade, 'Todas')}</select></div>
    <div class="fld f-sel"><label for="cs_categoriaId">Categoria</label><select class="inp" id="cs_categoriaId" data-cs="categoriaId">${opts(DB.categorias.map(k => [k.id, k.nome]), f.categoriaId, 'Todas')}</select></div>
    <div class="fld f-sel"><label for="cs_tipoAcaoId">Tipo de ação</label><select class="inp" id="cs_tipoAcaoId" data-cs="tipoAcaoId">${opts(DB.tiposAcao.filter(t => !f.categoriaId || t.categoriaId === f.categoriaId).map(t => [t.id, t.nome]), f.tipoAcaoId, 'Todos')}</select></div>
    <div class="fld f-sel"><label for="cs_prof">Profissional</label><select class="inp" id="cs_prof" data-cs="prof">${opcoesProf(f.prof)}</select></div>
    <button class="btn btn-g" data-a="csat-limpar">Limpar filtros</button></div></section>
  ${nf ? `<div class="chipsbar">${CSAT_FILTROS.filter(([k]) => f[k]).map(([k, t]) => `<span class="fchip"><span>${t}: ${esc(rotCsatFiltro(k, f[k]))}</span><button data-a="csat-chip" data-k="${k}" aria-label="Remover filtro ${t}">×</button></span>`).join('')}</div>` : ''}
  ${f.mesDe && f.mesAte && f.mesDe > f.mesAte ? `<div class="panel empty" style="margin-top:14px"><b>O mês inicial é posterior ao final.</b>Ajuste o período.</div>` : `
  ${painelCsat(f)}
  <div class="csat-detalhe-h"><h2>Detalhe por público</h2><div class="seg" role="group" aria-label="Público">${Object.entries(CSAT_PUB).map(([k, t]) => `<button data-a="csat-pub" data-v="${k}" class="${f.publico === k ? 'on' : ''}" aria-pressed="${f.publico === k}">${t}</button>`).join('')}</div></div>
  <div class="csat-cards">
    <div class="sc sc-static"><span class="sc-l">Nota média · ${CSAT_PUB[f.publico]}</span><span class="sc-n">${fmtMedia(c.media)}</span><span class="sc-s">${c.n ? 'escala de 1 a 5' : 'nenhuma nota válida vinculada no período'}</span></div>
    <div class="sc sc-static"><span class="sc-l">Retorno por ação</span><span class="sc-n">${retTxt}</span><span class="sc-s">${retSub}</span></div>
    <div class="sc sc-static"><span class="sc-l">Respostas válidas</span><span class="sc-n">${fmtNum(c.n)}</span><span class="sc-s">notas 1 a 5 vinculadas a ações realizadas</span></div>
  </div>
  ${painelCaptadas(f, c)}
  ${c.diverg.length ? `<div class="alert alert-warn" style="margin-top:12px"><b>${c.diverg.length} ${c.diverg.length === 1 ? 'resposta vinculada a ação' : 'respostas vinculadas a ações'} com “${f.publico === 'rh' ? 'CSAT enviado ao RH' : 'CSAT disponibilizado aos espectadores'}” diferente de Sim.</b> Elas contam na média, mas ficam fora do retorno até o registro da ação ser revisto. ${[...new Set(c.diverg.map(r => r.acaoId))].map(id => `<a href="#acao-${id}">${id}</a>`).join(', ')}</div>` : ''}
  <div class="g2" style="margin-top:16px">
    <section class="panel"><div class="sec"><div class="sec-h"><h2>Distribuição das notas</h2><span class="hint">${c.avaliadas} ${c.avaliadas === 1 ? 'ação avaliada' : 'ações avaliadas'}</span></div>
      ${c.n ? `<div class="bars">${[5, 4, 3, 2, 1].map(k => `<div class="br"><span>Nota ${k}</span><div class="track"><div class="fill" style="width:${c.dist[k - 1] / Math.max(...c.dist, 1) * 100}%"></div></div><span class="num">${c.dist[k - 1]}</span></div>`).join('')}</div>
      <p style="margin-top:8px"><b>Satisfeitos (notas 4 e 5): ${fmtPct2(c.satisfeitos, c.n)}</b> <span class="muted">· ${c.satisfeitos} de ${c.n} respostas válidas</span></p>` : '<p class="muted">Sem avaliações no período e filtros.</p>'}</div></section>
    <section class="panel"><div class="sec"><div class="sec-h"><h2>Registros que pedem revisão</h2><span class="hint">${CSAT_PUB[f.publico]} · todos os períodos</span></div>
      <ul class="csat-pend">
        <li><span>Aguardando vínculo com uma ação</span><b>${pend.aguardando}</b></li>
        <li><span>Conflitos de reimportação</span><b>${pend.conflito}</b></li>
        <li><span>Notas inválidas (fora de 1 a 5)</span><b>${pend.invalida}</b></li>
        <li><span>Sem nota (não entram na média)</span><b>${pend.vazia}</b></li>
        <li><span>Suspeitos de teste não confirmados</span><b>${pend.teste}</b></li>
        <li><span>Vinculados a ações não realizadas</span><b>${pend.naoRealizada}</b></li>
        <li><span>Excluídos dos cálculos</span><b>${pend.excluida}</b></li>
      </ul>
      ${det ? `<button class="btn btn-sm" data-a="csat-view" data-v="revisao" style="margin-top:10px">Abrir revisão</button>` : ''}
      <p class="hint" style="margin-top:8px">Estes itens não aparecem na Central de Pendências.</p></div></section>
  </div>
  ${det ? `<section class="panel" style="margin-top:16px"><div class="sec"><div class="sec-h"><h2>Avaliações e comentários vinculados</h2><span class="hint">${c.n} no período</span></div>
    ${c.n ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Realização</th><th>Cliente / ação</th><th class="num">Nota</th><th>Comentário</th><th>Recebida em</th></tr></thead><tbody>
      ${c.validas.slice().sort((x, y) => dataRef(byId(DB.acoes, y.acaoId)).localeCompare(dataRef(byId(DB.acoes, x.acaoId)))).slice(0, 50).map(r => { const a = byId(DB.acoes, r.acaoId); return `<tr><td class="date">${fmtData(dataRef(a))}</td><td><a href="#acao-${a.id}">${esc(cli(a.clienteId)?.nome)}</a><div class="l2">${esc(tipoA(a.tipoAcaoId)?.nome)} · ${a.id}</div></td><td class="num"><b>${r.d.nota}</b></td><td>${r.d.motivo ? esc(r.d.motivo) : '<span class="muted">—</span>'}</td><td class="date">${r.d.respondidoEm ? fmtData(r.d.respondidoEm) : '—'}</td></tr>`; }).join('')}
    </tbody></table></div>${c.n > 50 ? '<p class="hint" style="padding:8px 0">Mostrando as 50 mais recentes. A exportação traz todas.</p>' : ''}` : '<p class="muted">Nenhuma avaliação vinculada no período.</p>'}</div></section>` : ''}
  <p class="rule-note" style="margin-top:12px">Nota média = soma das notas válidas ÷ quantidade de notas válidas (cada resposta conta uma vez; arredondamento só na exibição). Retorno por ação = ações com ao menos uma resposta válida ÷ ações com envio registrado. RH e Espectadores são sempre calculados separadamente. A nota de recomendação (0 a 10) é guardada, mas não entra na média.</p>`}`;
}

/* ----- Painel CSAT: meta, envio e tendência mês a mês ----- */
const csatMeta = () => (DB.csatMeta != null ? DB.csatMeta : 4.75);
function mediaPublico(f, pub) {
  if (f.base === 'captada') { const k = calcCaptadas({ ...f, publico: pub }); return { n: k.n, media: k.media }; }
  const c = calcCsat({ ...f, publico: pub }); return { n: c.n, media: c.media };
}
function dadosPainel(f) {
  const realizadas = DB.acoes.filter(a => acaoNoFiltroCsat(a, f));
  const rh = realizadas.filter(a => a.realizacao?.csatRH === true).length, esp = realizadas.filter(a => a.realizacao?.csatEspectadores === true).length;
  const meses = mesesEntre(f.mesDe, f.mesAte).map(m => {
    const g = { ...f, mesDe: m, mesAte: m }, rr = DB.acoes.filter(a => acaoNoFiltroCsat(a, g));
    return { m, realizadas: rr.length, rh: rr.filter(a => a.realizacao?.csatRH === true).length, esp: rr.filter(a => a.realizacao?.csatEspectadores === true).length, E: mediaPublico(g, 'esp'), R: mediaPublico(g, 'rh') };
  });
  return { realizadas: realizadas.length, rh, esp, E: mediaPublico(f, 'esp'), R: mediaPublico(f, 'rh'), meses };
}
const fmtDif = d => (d >= 0 ? '+' : '−') + Math.abs(d).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function situacaoMeta(media) {
  if (media == null) return '<span class="badge st-cancelada nodot">Sem avaliações</span>';
  const d = Math.round(media * 100) / 100 - csatMeta();
  return d >= -1e-9 ? `<span class="badge st-realizada">Na meta · ${fmtDif(d)}</span>` : `<span class="badge meta-abaixo">Abaixo da meta · ${fmtDif(d)}</span>`;
}
function painelCsat(f) {
  const D = dadosPainel(f), meta = csatMeta(), adm = ehAdm();
  const temDados = D.meses.some(x => x.E.n || x.R.n);
  const ultimo = D.meses.slice().reverse().find(x => x.E.n);
  const captadasSemVinculo = f.base !== 'captada' && !D.E.n && !D.R.n && (DB.csatRespostas || []).some(r => !r.acaoId && !r.excluida && r.d.notaStatus === 'valida');
  const pctEnv = (n) => D.realizadas ? `${fmtPct2(n, D.realizadas)} das ações realizadas` : 'nenhuma ação realizada no período';
  return `<section class="panel csat-painel" aria-label="Painel CSAT"><div class="sec">
    <div class="sec-h"><h2>Painel CSAT</h2>
      <div class="actions">
        <div class="seg seg-sm" role="group" aria-label="Base de cálculo"><button data-a="csat-base" data-v="oficial" class="${f.base !== 'captada' ? 'on' : ''}" aria-pressed="${f.base !== 'captada'}">Oficial (vinculadas)</button><button data-a="csat-base" data-v="captada" class="${f.base === 'captada' ? 'on' : ''}" aria-pressed="${f.base === 'captada'}">Prévia (todas importadas)</button></div>
        ${adm ? `<button class="btn btn-sm btn-g" data-a="csat-meta">Meta: ${fmtMedia(meta)}</button>` : `<span class="tag">Meta: ${fmtMedia(meta)}</span>`}
      </div></div>
    <p class="hint" style="margin:-6px 0 12px">${f.base === 'captada' ? 'Prévia: inclui respostas ainda sem vínculo, pelo mês da data do evento informada na pesquisa; filtros adicionais não se aplicam a elas.' : 'Oficial: respostas válidas vinculadas a ações realizadas, pelo mês da data efetiva de realização.'} Escala de 1 a 5; RH e Espectadores calculados separadamente.</p>
    ${captadasSemVinculo ? `<div class="alert alert-warn" style="margin-bottom:12px">Há respostas importadas aguardando vínculo, por isso a base oficial ainda está vazia. <button class="linkbtn" data-a="csat-base" data-v="captada">Ver a prévia</button>${pode('csat_detalhe') ? ' ou <button class="linkbtn" data-a="csat-ir-aguardando">vincular agora</button>' : ''}.</div>` : ''}
    <div class="painel-kpis">
      <div class="pk pk-main"><span class="k">CSAT médio · Espectadores</span><span class="v">${fmtMedia(D.E.media)}</span><span class="s">${D.E.n} ${D.E.n === 1 ? 'resposta válida' : 'respostas válidas'} ${situacaoMeta(D.E.media)}</span></div>
      <div class="pk"><span class="k">CSAT médio · RH</span><span class="v">${fmtMedia(D.R.media)}</span><span class="s">${D.R.n} ${D.R.n === 1 ? 'resposta válida' : 'respostas válidas'} ${situacaoMeta(D.R.media)}</span></div>
      <div class="pk"><span class="k">Ações realizadas</span><span class="v">${fmtNum(D.realizadas)}</span><span class="s">no período e filtros</span></div>
      <div class="pk"><span class="k">CSAT disponibilizado aos espectadores</span><span class="v">${fmtNum(D.esp)}</span><span class="s">${pctEnv(D.esp)}</span></div>
      <div class="pk"><span class="k">CSAT enviado ao RH</span><span class="v">${fmtNum(D.rh)}</span><span class="s">${pctEnv(D.rh)}</span></div>
    </div>
    <div class="csat-chart-h"><h3>Média mensal x meta ${fmtMedia(meta)}</h3><div class="legend"><span><i style="background:var(--navy)"></i>Espectadores</span><span><i style="background:#10BDD0"></i>RH</span><span><i class="leg-meta"></i>Meta</span></div></div>
    ${temDados ? `<div class="chart-wrap">${graficoCsat(D.meses, meta)}</div>
      ${ultimo ? `<p class="csat-onde">Último mês com avaliações de espectadores: <b>${fmtMesLongo(ultimo.m)}</b>, média <b>${fmtMedia(ultimo.E.media)}</b> ${situacaoMeta(ultimo.E.media)} · média do período ${fmtMedia(D.E.media)}.</p>` : ''}`
      : `<div class="empty" style="padding:28px 12px"><b>Sem avaliações no período.</b>${f.base !== 'captada' ? 'A linha mensal aparece quando houver respostas vinculadas a ações realizadas.' : 'Importe avaliações para ver a linha mensal.'}</div>`}
    <div class="tbl-wrap" style="margin-top:14px"><table class="tbl"><thead><tr><th>Mês</th><th class="num">Ações realizadas</th><th class="num">CSAT aos espectadores</th><th class="num">CSAT ao RH</th><th class="num">Respostas esp.</th><th class="num">Média esp.</th><th class="num">Respostas RH</th><th class="num">Média RH</th><th>Espectadores x meta</th></tr></thead><tbody>
      ${D.meses.map(x => `<tr><td class="nowrap">${fmtMesLongo(x.m)}</td><td class="num">${x.realizadas}</td><td class="num">${x.esp}${x.realizadas ? ` <span class="muted small">(${fmtPct2(x.esp, x.realizadas)})</span>` : ''}</td><td class="num">${x.rh}${x.realizadas ? ` <span class="muted small">(${fmtPct2(x.rh, x.realizadas)})</span>` : ''}</td><td class="num">${x.E.n}</td><td class="num"><b>${x.E.n ? fmtMedia(x.E.media) : '—'}</b></td><td class="num">${x.R.n}</td><td class="num">${x.R.n ? fmtMedia(x.R.media) : '—'}</td><td>${x.E.n ? situacaoMeta(x.E.media) : '<span class="muted small">sem avaliações</span>'}</td></tr>`).join('')}
      <tr><td><b>Período</b></td><td class="num"><b>${D.realizadas}</b></td><td class="num"><b>${D.esp}</b></td><td class="num"><b>${D.rh}</b></td><td class="num"><b>${D.E.n}</b></td><td class="num"><b>${D.E.n ? fmtMedia(D.E.media) : '—'}</b></td><td class="num"><b>${D.R.n}</b></td><td class="num"><b>${D.R.n ? fmtMedia(D.R.media) : '—'}</b></td><td>${situacaoMeta(D.E.media)}</td></tr>
    </tbody></table></div>
    <p class="hint" style="margin-top:8px">A média do período é recalculada a partir de todas as respostas do período, não pela média das médias mensais. Meses sem avaliações ficam sem ponto na linha.</p>
  </div></section>`;
}
function graficoCsat(meses, meta) {
  const W = Math.max(1000, meses.length * 92 + 90), H = 300, L = 56, R = 28, T = 26, B = 38;
  const vals = meses.flatMap(x => [x.E.media, x.R.media]).filter(v => v != null);
  const lo = Math.min(4, Math.floor(Math.min(meta, ...vals) * 4) / 4 - 0.25), hi = 5;
  const y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo));
  const gw = (W - L - R) / meses.length, x = i => L + gw * i + gw / 2;
  const passo = hi - lo > 2 ? 0.5 : 0.25; const ticks = []; for (let v = lo; v <= hi + 1e-9; v += passo) ticks.push(Math.round(v * 100) / 100);
  const fmt = v => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const linha = (k, cor, dash) => { let d = '', aberto = false; meses.forEach((m, i) => { const v = m[k].media; if (v == null) { aberto = false; return; } d += `${aberto ? 'L' : 'M'}${x(i)} ${y(v)}`; aberto = true; }); return d ? `<path d="${d}" fill="none" stroke="${cor}" ${dash || 'stroke-width="3"'} stroke-linejoin="round"/>` : ''; };
  const pontos = (k, cor, acima) => meses.map((m, i) => { const v = m[k].media; if (v == null) return ''; const ok = Math.round(v * 100) / 100 >= meta - 1e-9; if (k === 'R') return `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${ok ? cor : '#fff'}" stroke="${cor}" stroke-width="2"><title>${fmtMesLongo(m.m)} · RH: ${fmt(v)} (${m[k].n} respostas)</title></circle>`; return `<circle cx="${x(i)}" cy="${y(v)}" r="6" fill="${ok ? cor : '#fff'}" stroke="${ok ? cor : '#b23b3b'}" stroke-width="2.2"><title>${fmtMesLongo(m.m)} · ${k === 'E' ? 'Espectadores' : 'RH'}: ${fmt(v)} (${m[k].n} respostas)</title></circle><text x="${x(i)}" y="${y(v) + (acima ? -11 : 19)}" font-size="14" text-anchor="middle" font-weight="700" fill="${ok ? '#17202c' : '#9b2c2c'}">${fmt(v)}</text>`; }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;min-width:720px;display:block" role="img" aria-label="Média mensal do CSAT de espectadores e RH comparada à meta de ${fmt(meta)}">
    ${ticks.map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#e7ebf0"/><text x="${L - 8}" y="${y(v) + 4}" font-size="13" text-anchor="end" fill="#6b7686">${fmt(v)}</text>`).join('')}
    <rect x="${L}" y="${y(meta)}" width="${W - L - R}" height="${Math.max(0, y(lo) - y(meta))}" fill="#fbecec" opacity="0.45"/>
    <line x1="${L}" x2="${W - R}" y1="${y(meta)}" y2="${y(meta)}" stroke="#b23b3b" stroke-width="1.5" stroke-dasharray="6 5"/>
    <text x="${W - R}" y="${y(meta) - 6}" font-size="13.5" text-anchor="end" font-weight="700" fill="#9b2c2c">Meta ${fmt(meta)}</text>
    ${linha('R', '#10BDD0', 'stroke-width="1.8" opacity="0.75"')}${linha('E', '#173F70')}
    ${pontos('R', '#10BDD0', false)}${pontos('E', '#173F70', true)}
    ${meses.map((m, i) => `<text x="${x(i)}" y="${H - 12}" font-size="13.5" text-anchor="middle" fill="#3f4a59">${fmtMes(m.m)}</text>`).join('')}
    <line x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}" stroke="#aab3bf"/>
  </svg>`;
}
/* Exemplos fictícios para demonstração do painel (opcional, removíveis). */

/* ----- Painel de conferência: notas captadas nas importações (inclui respostas sem vínculo) ----- */
function calcCaptadas(f) {
  const R = (DB.csatRespostas || []).filter(r => r.publico === f.publico && !r.excluida && r.d.notaStatus === 'valida' && r.d.dataEvento
    && (!f.mesDe || r.d.dataEvento.slice(0, 7) >= f.mesDe) && (!f.mesAte || r.d.dataEvento.slice(0, 7) <= f.mesAte));
  const soma = R.reduce((t, r) => t + r.d.nota, 0);
  const porOrigem = DB.csatOrigens.filter(o => o.publico === f.publico).map(o => { const x = R.filter(r => r.origemId === o.id); return { o, n: x.length, media: x.length ? x.reduce((t, r) => t + r.d.nota, 0) / x.length : null, aguardando: x.filter(r => !r.acaoId).length, teste: x.filter(r => r.teste).length }; }).filter(x => x.n);
  return { n: R.length, media: R.length ? soma / R.length : null, aguardando: R.filter(r => !r.acaoId).length, vinculadas: R.filter(r => r.acaoId).length, teste: R.filter(r => r.teste).length, dist: [1, 2, 3, 4, 5].map(k => R.filter(r => r.d.nota === k).length), porOrigem };
}
function painelCaptadas(f, c) {
  const k = calcCaptadas(f), det = pode('csat_detalhe');
  if (!DB.csatRespostas || !DB.csatRespostas.some(r => r.publico === f.publico)) {
    return `<section class="panel csat-capt" style="margin-top:16px"><div class="sec"><div class="sec-h"><h2>Nota CSAT captada · ${CSAT_PUB[f.publico]}</h2></div>
      <p class="muted">Nenhuma avaliação de ${CSAT_PUB[f.publico]} foi importada neste navegador. ${pode('csat_importar') ? 'Use “Importar avaliações” com o arquivo “Exportar (pivot BI)” do Mast Digital.' : 'Peça a quem tem a permissão de importação para trazer o arquivo do Mast Digital.'}</p></div></section>`;
  }
  return `<section class="panel csat-capt" style="margin-top:16px"><div class="sec">
    <div class="sec-h"><h2>Nota CSAT captada · ${CSAT_PUB[f.publico]}</h2><span class="hint">conferência das importações · período pela data do evento informada na pesquisa</span></div>
    ${!c.n && k.aguardando ? `<div class="alert alert-warn" style="margin-bottom:12px"><b>${k.aguardando} ${k.aguardando === 1 ? 'resposta válida importada aguarda' : 'respostas válidas importadas aguardam'} vínculo com uma ação.</b> Por isso o indicador oficial acima ainda mostra “Sem avaliações”. ${det ? '<button class="linkbtn" data-a="csat-ir-aguardando">Vincular agora</button>' : ''}</div>` : ''}
    <div class="capt-grid">
      <div class="capt-num"><span class="k">Nota média captada</span><span class="v">${fmtMedia(k.media)}</span><span class="s">${k.n} ${k.n === 1 ? 'nota válida' : 'notas válidas'} de 1 a 5 · ${k.vinculadas} vinculadas · ${k.aguardando} aguardando vínculo${k.teste ? ` · ${k.teste} suspeita(s) de teste não confirmada(s)` : ''}</span></div>
      <div class="bars capt-bars">${k.n ? [5, 4, 3, 2, 1].map(n => `<div class="br"><span>Nota ${n}</span><div class="track"><div class="fill" style="width:${k.dist[n - 1] / Math.max(...k.dist, 1) * 100}%"></div></div><span class="num">${k.dist[n - 1]}</span></div>`).join('') : '<p class="muted">Nenhuma nota válida no período.</p>'}</div>
    </div>
    ${k.porOrigem.length ? `<div class="tbl-wrap" style="margin-top:12px"><table class="tbl"><thead><tr><th>Pesquisa / campanha</th><th class="num">Notas válidas</th><th class="num">Média captada</th><th class="num">Aguardando vínculo</th><th class="num">Suspeitas de teste</th></tr></thead><tbody>
      ${k.porOrigem.map(x => `<tr><td>${esc(x.o.nome)}</td><td class="num">${x.n}</td><td class="num"><b>${fmtMedia(x.media)}</b></td><td class="num">${x.aguardando}</td><td class="num">${x.teste}</td></tr>`).join('')}</tbody></table></div>` : ''}
    <p class="hint" style="margin-top:10px">Inclui respostas ainda sem vínculo e não aplica os filtros adicionais (cliente, modalidade etc.), porque a resposta só passa a ter ação depois do vínculo. Excluídas e notas vazias ou inválidas ficam fora. O indicador oficial é o dos cartões acima: só respostas vinculadas a ações realizadas, pela data de realização.</p>
  </div></section>`;
}

/* ----- Tela: importação ----- */
function sugestaoOrigem(nome) { return String(nome || '').replace(/\.(xlsx|xls)$/i, '').replace(/[_-]+/g, ' ').replace(/\bpivot\b.*$/i, '').replace(/\s+/g, ' ').trim(); }
function telaImportarCsat() {
  const s = ui.csatImp || (ui.csatImp = { etapa: 'arquivo', origemId: '', novaNome: '', novoPub: '', arquivo: '', parsed: null, rec: null, mapa: {}, linhas: null, confirmaEstrutura: false, motivoTeste: 'Registro de teste' });
  const head = `<div class="crumb"><button class="btn btn-g btn-sm" data-a="csat-view" data-v="resumo">${IC.voltar}Voltar para Avaliações / CSAT</button></div><h2 class="csat-h2">Importar avaliações</h2>`;
  const orient = `<div class="alert alert-info"><b>Como exportar:</b> ${esc(CSAT_ORIENT)} A exportação simples de respondentes não contém as notas e não serve para o indicador.</div>`;
  if (s.etapa === 'arquivo' || s.etapa === 'mapear') {
    const orig = DB.csatOrigens.find(o => o.id === s.origemId);
    return `${head}<section class="panel"><div class="sec">${orient}
      <div class="grid" style="margin-top:14px">
        <div class="fld c6"><label for="ci_arquivo">Arquivo Excel (pivot BI) <span class="req">*</span></label><input type="file" class="inp" id="ci_arquivo" accept=".xlsx,.xls" style="padding-top:6px">${s.arquivo ? `<div class="hint">Selecionado: ${esc(s.arquivo)}</div>` : ''}<div class="err-msg" id="err_ci_arquivo"></div></div>
        <div class="fld c6"><label for="ci_origem">Pesquisa / campanha de origem <span class="req">*</span></label><select class="inp" id="ci_origem" data-ci="origemId">${opts([...DB.csatOrigens.map(o => [o.id, `${o.nome} · ${CSAT_PUB[o.publico]}`]), ['__nova', 'Nova origem…']], s.origemId || (DB.csatOrigens.length ? '' : '__nova'), 'Selecione')}</select>
          <div class="hint">A origem + resposta_id identificam cada resposta. Renomear o arquivo não cria duplicidade.</div><div class="err-msg" id="err_ci_origem"></div></div>
        ${s.origemId === '__nova' || (!DB.csatOrigens.length && !s.origemId) ? `
        <div class="fld c6"><label for="ci_nome">Nome da nova origem <span class="req">*</span></label><input class="inp" id="ci_nome" data-ci="novaNome" value="${esc(s.novaNome)}" maxlength="80" placeholder="Ex.: Pesquisa clientes RH 2026"><div class="hint">${s.arquivo ? 'Sugestão a partir do nome do arquivo; confira.' : ''}</div><div class="err-msg" id="err_ci_nome"></div></div>
        <div class="fld c6"><span class="lbl">Público da pesquisa <span class="req">*</span></span><div class="radios" id="ci_pub">${Object.entries(CSAT_PUB).map(([k, t]) => `<label><input type="radio" name="ci_pub" data-ci="novoPub" value="${k}" ${s.novoPub === k ? 'checked' : ''}> ${t}</label>`).join('')}</div><div class="hint">Informe o público de quem respondeu. O sistema não deduz pelo e-mail ou documento.</div><div class="err-msg" id="err_ci_pub"></div></div>` : orig ? `<div class="fld c6"><span class="lbl">Público</span><div class="legado">${CSAT_PUB[orig.publico]}</div><div class="hint">Definido na origem; para outro público, crie outra origem.</div></div>` : ''}
      </div>
      ${s.etapa === 'mapear' ? blocoMapeamento(s) : ''}
      <div id="ciErr"></div></div>
      <div class="form-foot"><button class="btn" data-a="csat-view" data-v="resumo">Cancelar</button><button class="btn btn-p" data-a="csat-analisar">${s.etapa === 'mapear' ? 'Aplicar mapeamento e analisar' : 'Analisar arquivo'}</button></div></section>`;
  }
  // Prévia
  const L = s.linhas, k = contagensCsat(L), orig = DB.csatOrigens.find(o => o.id === s.origemId);
  const nomeOrig = orig ? orig.nome : s.novaNome, pub = orig ? orig.publico : s.novoPub;
  const sit = l => ({ novo: '<span class="badge st-realizada">Nova</span>', igual: '<span class="badge st-cancelada">Já importada</span>', outraOrigem: '<span class="badge st-cancelada">Já importada em outra origem</span>', conflito: '<span class="badge st-pendente">Alterada: revisar</span>', semId: '<span class="badge" style="background:var(--err-bg);color:var(--err)">Sem ID</span>', repetida: '<span class="badge" style="background:var(--err-bg);color:var(--err)">Repetida no arquivo</span>' })[l.situacao];
  const testes = L.filter(l => l.teste && (l.situacao === 'novo'));
  const card = (t, n, sub = '') => `<div class="kpi"><div class="k">${t}</div><div class="v">${n}</div>${sub ? `<div class="s">${sub}</div>` : ''}</div>`;
  return `${head}<section class="panel"><div class="sec">
    <p><b>${esc(s.arquivo)}</b> · aba “${esc(s.parsed.aba)}” · origem <b>${esc(nomeOrig)}</b> · público <b>${CSAT_PUB[pub]}</b>. Nada foi gravado ainda.</p>
    <div class="kpis" style="margin-top:12px">${card('Total de registros', k.total)}${card('Novos', k.novos)}${card('Já importados', k.iguais)}${card('Alterados (conflito)', k.conflitos)}${card('Com problemas', k.problemas, 'nota, data ou ID')}${card('Suspeitos de teste', k.teste)}${card('Sem vínculo confirmado', k.semVinculo, `${k.comSugestao} com sugestão de ação`)}</div>
    ${k.naoImportaveis ? `<div class="alert alert-err">${k.naoImportaveis} ${k.naoImportaveis === 1 ? 'linha não será importada' : 'linhas não serão importadas'} (sem resposta_id ou repetidas no arquivo).</div>` : ''}
    <p class="hint">Respostas novas são gravadas aguardando vínculo e só entram nos indicadores depois que a ação for confirmada na revisão. Notas vazias não viram zero; notas fora de 1 a 5 ficam para revisão. Respostas alteradas não substituem as gravadas: ficam como conflito para decisão.</p>
    ${testes.length ? `<div class="csat-teste"><h3>Suspeitos de teste (${testes.length})</h3><p class="hint">Marque apenas os que devem ficar fora dos indicadores. Sem marcação, ficam sinalizados para revisão.</p>
      ${testes.map(l => `<label class="check"><input type="checkbox" data-ci-teste="${l.linha}" ${l.confirmaTeste ? 'checked' : ''}> Linha ${l.linha} · resposta ${esc(l.respostaId)} · empresa “${esc(l.d.empresa)}” · nota ${esc(l.d.notaTxt || 'vazia')}</label>`).join('')}
      ${fld('ci_motivoTeste', 'Motivo da exclusão', `<input class="inp" id="ci_motivoTeste" data-ci="motivoTeste" value="${esc(s.motivoTeste)}" maxlength="120">`, { cls: 'full' })}</div>` : ''}
    </div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th class="num">Linha</th><th>Situação</th><th>resposta_id</th><th>Empresa informada</th><th>Data do evento</th><th>Ação informada</th><th class="num">Nota</th><th>Observações</th></tr></thead><tbody>
      ${L.map(l => `<tr><td class="num">${l.linha}</td><td>${sit(l)}${l.teste ? ' <span class="tag">teste?</span>' : ''}</td><td class="tab-nums">${esc(l.respostaId)}</td><td>${esc(l.d.empresa)}</td><td class="date">${l.d.dataEvento ? fmtData(l.d.dataEvento) : `<span class="muted">${esc(l.d.dataEventoTxt || '—')}</span>`}</td><td>${esc(l.d.acaoTxt || '—')}</td><td class="num">${l.d.notaStatus === 'valida' ? l.d.nota : `<span class="muted">${esc(l.d.notaTxt || 'vazia')}</span>`}</td>
        <td class="small">${l.problemas.map(p => `<div style="color:${p.startsWith('Várias') ? 'var(--warn)' : 'var(--err)'}">${esc(p)}</div>`).join('')}${l.situacao === 'novo' ? `<div class="muted">${l.sugestoes.length ? `Sugestão: ${l.sugestoes.map(x => x.id).join(', ')} (confirmar na revisão)` : 'Sem sugestão de ação'}</div>` : ''}</td></tr>`).join('')}
    </tbody></table></div>
    <div class="form-foot"><button class="btn" data-a="csat-imp-voltar">Voltar</button><button class="btn btn-p" data-a="csat-gravar" ${k.novos + k.conflitos ? '' : 'disabled'}>Gravar ${k.novos} ${k.novos === 1 ? 'nova' : 'novas'}${k.conflitos ? ` e ${k.conflitos} para revisão` : ''}</button></div></section>`;
}
function blocoMapeamento(s) {
  const r = s.rec, desc = r.desconhecidas.map(i => [String(i), s.parsed.cab[i]]);
  return `<div class="alert alert-warn" style="margin-top:14px"><b>Estrutura não reconhecida.</b> Faltam colunas obrigatórias: ${r.faltam.map(k => `“${CSAT_CAMPOS.find(c => c[0] === k)[1]}”`).join(', ')}. Indique a coluna correspondente apenas se tiver certeza de que é a mesma pergunta; uma pergunta diferente não pode ser usada como CSAT. Se não for o caso, cancele e baixe a versão “Exportar (pivot BI)”.</div>
    <div class="grid" style="margin-top:10px">${r.faltam.map(k => fld('ci_map_' + k, CSAT_CAMPOS.find(c => c[0] === k)[1], `<select class="inp" id="ci_map_${k}" data-ci-map="${k}">${opts(desc, s.mapa[k] ?? '', 'Não existe neste arquivo')}</select>`, { cls: 'c6', hint: k === 'nota' ? 'Deve ser a pergunta de satisfação de 1 a 5, não a de recomendação.' : '' })).join('')}</div>`;
}

/* ----- Tela: revisão de registros ----- */
const REV_FILTROS = [['aguardando', 'Aguardando vínculo'], ['conflito', 'Conflitos'], ['problema', 'Nota inválida ou vazia'], ['teste', 'Suspeitos de teste'], ['divergencia', 'Envio divergente'], ['vinculadas', 'Vinculadas'], ['excluidas', 'Excluídas'], ['todas', 'Todas']];
function filtroRev(r, k) {
  const a = r.acaoId && byId(DB.acoes, r.acaoId), flag = r.publico === 'rh' ? 'csatRH' : 'csatEspectadores';
  return { aguardando: !r.acaoId && !r.excluida, conflito: !!r.conflito, problema: r.d.notaStatus !== 'valida' && !r.excluida, teste: r.teste && !r.excluida,
    divergencia: !!a && !r.excluida && r.d.notaStatus === 'valida' && a.realizacao?.[flag] !== true, vinculadas: !!r.acaoId, excluidas: !!r.excluida, todas: true }[k];
}
function telaRevisaoCsat() {
  const rv = ui.csatRev || (ui.csatRev = { filtro: 'aguardando', lote: '', publico: ui.csat.publico, q: '', pag: 1 });
  const base = DB.csatRespostas.filter(r => (!rv.publico || r.publico === rv.publico) && (!rv.lote || r.loteId === rv.lote || (r.conflito && r.conflito.loteId === rv.lote)));
  const q = norm(rv.q);
  const lista = base.filter(r => filtroRev(r, rv.filtro) && (!q || norm(r.d.empresa).includes(q) || r.respostaId.includes(rv.q.trim()) || (r.acaoId || '').toLowerCase().includes(q)));
  const pags = Math.max(1, Math.ceil(lista.length / 25)); if (rv.pag > pags) rv.pag = pags;
  const rev = pode('csat_revisar'), exc = pode('csat_excluir');
  const orig = id => DB.csatOrigens.find(o => o.id === id)?.nome || id;
  const chips = r => [r.conflito ? '<span class="badge st-pendente">Conflito</span>' : '', !r.acaoId && !r.excluida ? '<span class="badge st-agendada">Aguardando vínculo</span>' : '', r.d.notaStatus === 'invalida' ? '<span class="badge" style="background:var(--err-bg);color:var(--err)">Nota inválida</span>' : '', r.d.notaStatus === 'vazia' ? '<span class="badge st-cancelada">Sem nota</span>' : '', r.teste && !r.excluida ? '<span class="badge st-pendente">Teste?</span>' : '', r.excluida ? '<span class="badge st-cancelada">Excluída</span>' : '', r.acaoId && filtroRev(r, 'divergencia') ? '<span class="badge st-pendente">Envio divergente</span>' : '', r.d.acoes.length > 1 ? '<span class="tag">várias ações</span>' : ''].join(' ');
  return `<div class="crumb"><button class="btn btn-g btn-sm" data-a="csat-view" data-v="resumo">${IC.voltar}Voltar para Avaliações / CSAT</button></div>
  <h2 class="csat-h2">Revisão das avaliações</h2>
  <section class="qbar">
    <div class="seg" role="group" aria-label="Público">${[['', 'Todos'], ...Object.entries(CSAT_PUB)].map(([k, t]) => `<button data-a="rev-pub" data-v="${k}" class="${rv.publico === k ? 'on' : ''}">${t}</button>`).join('')}</div>
    <div class="search"><label for="rv_q" class="sr">Buscar por empresa, resposta_id ou código da ação</label>${IC_BUSCA}<input type="search" class="inp" id="rv_q" data-rv="q" value="${esc(rv.q)}" placeholder="Empresa, resposta_id ou código da ação"></div>
    ${rv.lote ? `<span class="fchip"><span>Lote ${esc(rv.lote)}</span><button data-a="rev-lote" data-v="" aria-label="Remover filtro de lote">×</button></span>` : ''}
  </section>
  <div class="stf" role="group" aria-label="Situação" style="margin:12px 0">${REV_FILTROS.map(([k, t]) => `<button data-a="rev-filtro" data-v="${k}" class="${rv.filtro === k ? 'on' : ''}" aria-pressed="${rv.filtro === k}">${t} <span class="n">${base.filter(r => filtroRev(r, k)).length}</span></button>`).join('')}</div>
  <div class="panel">${lista.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Resposta</th><th>Empresa informada</th><th>Evento (pesquisa)</th><th>Ação informada</th><th class="num">Nota</th><th>Situação</th><th>Ação vinculada</th><th class="act"></th></tr></thead><tbody>
    ${lista.slice((rv.pag - 1) * 25, rv.pag * 25).map(r => { const a = r.acaoId && byId(DB.acoes, r.acaoId); return `<tr><td class="tab-nums">${esc(r.respostaId)}<div class="l2">${esc(orig(r.origemId))} · ${CSAT_PUB[r.publico]} · ${r.loteId}</div></td><td>${esc(r.d.empresa || '—')}</td><td class="date">${r.d.dataEvento ? fmtData(r.d.dataEvento) : esc(r.d.dataEventoTxt || '—')}<div class="l2">recebida ${r.d.respondidoEm ? fmtData(r.d.respondidoEm) : '—'}</div></td><td>${esc(r.d.acaoTxt || '—')}${r.acaoPrincipalTxt ? `<div class="l2">principal: ${esc(r.acaoPrincipalTxt)}</div>` : ''}</td>
      <td class="num">${r.d.notaStatus === 'valida' ? `<b>${r.d.nota}</b>` : `<span class="muted">${esc(r.d.notaTxt || 'vazia')}</span>`}</td><td>${chips(r)}</td>
      <td>${a ? `<a href="#acao-${a.id}">${a.id}</a><div class="l2">${esc(cli(a.clienteId)?.nome)} · ${fmtData(dataRef(a))} · ${STATUS[a.status]}</div>` : '<span class="muted">—</span>'}</td>
      <td class="act"><div class="actions" style="justify-content:flex-end">${r.conflito && rev ? `<button class="btn btn-sm" data-a="rev-conflito" data-id="${r.id}">Resolver conflito</button>` : ''}${rev && !r.excluida ? `<button class="btn btn-sm" data-a="rev-vincular" data-id="${r.id}">${r.acaoId ? 'Corrigir vínculo' : 'Vincular'}</button>` : ''}${exc ? `<button class="btn btn-sm btn-g" data-a="rev-excluir" data-id="${r.id}">${r.excluida ? 'Reincluir' : 'Excluir'}</button>` : ''}<button class="btn btn-sm btn-g" data-a="rev-hist" data-id="${r.id}">Histórico</button></div></td></tr>`; }).join('')}
  </tbody></table></div><div class="tbl-foot"><span>${lista.length} registros</span>${pags > 1 ? `<div class="actions"><button class="btn btn-sm" data-a="rev-pag" data-v="-1" ${rv.pag === 1 ? 'disabled' : ''}>Anterior</button><span>Página ${rv.pag} de ${pags}</span><button class="btn btn-sm" data-a="rev-pag" data-v="1" ${rv.pag === pags ? 'disabled' : ''}>Próxima</button></div>` : ''}</div>`
    : `<div class="empty"><b>Nenhum registro nesta situação.</b>${DB.csatRespostas.length ? 'Escolha outra situação acima.' : 'Nenhuma avaliação foi importada neste navegador.'}</div>`}</div>
  ${!rev ? '<p class="hint" style="margin-top:10px">Seu acesso permite consultar; vincular e resolver conflitos exige a permissão “Revisar vínculos e conflitos”.</p>' : ''}`;
}
function telaLotesCsat() {
  const orig = id => DB.csatOrigens.find(o => o.id === id);
  return `<div class="crumb"><button class="btn btn-g btn-sm" data-a="csat-view" data-v="resumo">${IC.voltar}Voltar para Avaliações / CSAT</button></div>
  <h2 class="csat-h2">Histórico de importações</h2>
  <div class="panel">${DB.csatLotes.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Lote</th><th>Importado em</th><th>Usuário</th><th>Origem · público</th><th>Arquivo</th><th class="num">Total</th><th class="num">Novos</th><th class="num">Já importados</th><th class="num">Conflitos</th><th class="num">Problemas</th><th class="num">Teste excluídos</th><th class="act"></th></tr></thead><tbody>
    ${DB.csatLotes.slice().reverse().map(l => `<tr><td class="tab-nums"><b>${l.id}</b></td><td class="date">${fmtDataHora(l.em)}</td><td>${esc(l.por)}</td><td>${esc(orig(l.origemId)?.nome)} · ${CSAT_PUB[orig(l.origemId)?.publico] || ''}</td><td>${esc(l.arquivo)}</td><td class="num">${l.k.total}</td><td class="num">${l.k.novos}</td><td class="num">${l.k.iguais}</td><td class="num">${l.k.conflitos}</td><td class="num">${l.k.problemas}</td><td class="num">${l.k.testeExcluidos}</td><td class="act"><button class="btn btn-sm" data-a="rev-lote" data-v="${l.id}">Ver registros</button></td></tr>`).join('')}
  </tbody></table></div>` : '<div class="empty"><b>Nenhuma importação neste navegador.</b>As importações aparecem aqui com arquivo, data, usuário e contagens.</div>'}</div>
  <h3 style="margin:18px 0 8px">Origens cadastradas</h3>
  <div class="panel">${DB.csatOrigens.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Origem</th><th>Público</th><th>Criada em</th><th class="num">Respostas</th></tr></thead><tbody>${DB.csatOrigens.map(o => `<tr><td>${esc(o.nome)}</td><td>${CSAT_PUB[o.publico]}</td><td class="date">${fmtDataHora(o.em)}</td><td class="num">${DB.csatRespostas.filter(r => r.origemId === o.id).length}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Nenhuma origem cadastrada.</div>'}</div>`;
}

/* ----- Resumo na página da ação ----- */
function csatResumoAcao(a) {
  if (!pode('csat_ver') || !DB.csatRespostas) return '';
  const linhas = Object.keys(CSAT_PUB).map(pub => {
    const rs = DB.csatRespostas.filter(r => r.acaoId === a.id && r.publico === pub && respValidaVinculada(r)); if (!rs.length) return '';
    const flag = pub === 'rh' ? 'csatRH' : 'csatEspectadores';
    return `<div><dt>Avaliações importadas · ${CSAT_PUB[pub]}</dt><dd>${rs.length} ${rs.length === 1 ? 'resposta' : 'respostas'} · média ${fmtMedia(rs.reduce((s, r) => s + r.d.nota, 0) / rs.length)}${a.realizacao?.[flag] !== true ? ' <span class="badge st-pendente">envio registrado ≠ Sim</span>' : ''}</dd></div>`;
  }).join('');
  return linhas ? `<dl class="kv" style="margin-top:14px">${linhas}</dl>` : '';
}

/* ----- Gravação ----- */
function gravarImportacaoCsat() {
  const s = ui.csatImp, L = s.linhas, quem = usr().nome, em = new Date().toISOString();
  const marcados = L.filter(l => l.situacao === 'novo' && l.teste && l.confirmaTeste);
  if (marcados.length && String(s.motivoTeste || '').trim().length < 5) { mostrarErros({ ci_motivoTeste: 'Informe o motivo da exclusão (mínimo de 5 caracteres).' }); return; }
  let origemId = s.origemId;
  if (origemId === '__nova' || !origemId) {
    const ex = DB.csatOrigens.find(o => norm(o.nome) === norm(s.novaNome) && o.publico === s.novoPub);
    if (ex) origemId = ex.id;
    else { origemId = 'OR-' + pad(DB.csatOrigens.length + 1, 2); DB.csatOrigens.push({ id: origemId, nome: s.novaNome.trim(), publico: s.novoPub, perguntas: s.perguntas, em, por: quem }); }
  }
  const o = DB.csatOrigens.find(x => x.id === origemId);
  const loteId = 'L-' + pad(DB.csatLotes.length + 1, 4);
  let seq = DB.csatRespostas.length;
  L.forEach(l => {
    if (l.situacao === 'novo') {
      const r = { id: 'AV-' + pad(++seq, 6), origemId, publico: o.publico, respostaId: l.respostaId, loteId, hash: l.hash, d: l.d, teste: l.teste, acaoId: null, acaoPrincipalTxt: l.d.acoes.length === 1 ? l.d.acoes[0] : '', excluida: null, conflito: null,
        hist: [{ em, por: quem, tipo: 'Importação', texto: `Lote ${loteId}, linha ${l.linha} do arquivo ${s.arquivo}.` }] };
      if (l.teste && l.confirmaTeste) { r.excluida = { motivo: s.motivoTeste.trim(), em, por: quem }; r.hist.push({ em, por: quem, tipo: 'Exclusão', texto: 'Excluída dos cálculos na importação: ' + s.motivoTeste.trim() }); }
      DB.csatRespostas.push(r);
    } else if (l.situacao === 'conflito') {
      const r = byId(DB.csatRespostas, l.existente);
      r.conflito = { d: l.d, hash: l.hash, loteId, em };
      r.hist.push({ em, por: quem, tipo: 'Conflito', texto: `Lote ${loteId} trouxe conteúdo diferente para o mesmo resposta_id. Valores atuais mantidos até a revisão.` });
    }
  });
  const k = contagensCsat(L);
  DB.csatLotes.push({ id: loteId, origemId, arquivo: s.arquivo, em, por: quem, k: { ...k, testeExcluidos: marcados.length } });
  salvar(); ui.csatImp = null; ui.csatView = 'revisao'; ui.csatRev = { filtro: 'todas', lote: loteId, publico: '', q: '', pag: 1 };
  toast(`Lote ${loteId} gravado: ${k.novos} novas (aguardando vínculo), ${k.iguais} já importadas, ${k.conflitos} para revisão.`); render();
}

/* ----- Modais de revisão ----- */
function modalVincular(rid) {
  const r = byId(DB.csatRespostas, rid); if (!r) return;
  ui.vinc = { rid, sel: r.acaoId || '', principal: r.acaoPrincipalTxt || '', q: '', memorizar: !DB.csatMapaEmpresas[norm(r.d.empresa)] };
  abrirModal({ titulo: `${r.acaoId ? 'Corrigir vínculo' : 'Vincular'} · resposta ${esc(r.respostaId)}`, wide: true, corpo: '<div id="vincCorpo"></div>',
    rodape: `<button class="btn" data-a="modal-fechar">Cancelar</button>${r.acaoId ? '<button class="btn btn-d" data-a="vinc-remover">Remover vínculo</button>' : '<button class="btn" data-a="modal-fechar">Manter aguardando vínculo</button>'}<button class="btn btn-p" data-a="vinc-ok">Confirmar vínculo</button>`,
    onBind: () => renderVinc() });
}
function linhaAcaoVinc(a, mot) {
  return `<label class="vinc-op"><input type="radio" name="vinc_sel" value="${a.id}" ${ui.vinc.sel === a.id ? 'checked' : ''}><span><b>${a.id}</b> · ${esc(cli(a.clienteId)?.nome)} — ${esc(uni(a.unidadeId)?.nome)}<br><span class="muted small">${fmtData(dataRef(a))} ${a.inicio} · ${esc(tipoA(a.tipoAcaoId)?.nome)} · ${STATUS[a.status]}${mot ? ' · ' + esc(mot.join('; ')) : ''}</span></span></label>`;
}
function renderVinc() {
  const v = ui.vinc, r = byId(DB.csatRespostas, v.rid), sug = sugerirAcoes(r.d);
  const q = norm(v.q), res = q.length >= 2 ? DB.acoes.filter(a => norm(cli(a.clienteId)?.nome).includes(q) || norm(a.chamado).includes(q) || a.id.toLowerCase().includes(q)).sort((x, y) => dataRef(y).localeCompare(dataRef(x))).slice(0, 12) : [];
  const atual = r.acaoId && byId(DB.acoes, r.acaoId);
  $('#vincCorpo').innerHTML = `
    <dl class="kv"><div><dt>Empresa informada</dt><dd>${esc(r.d.empresa || '—')}</dd></div><div><dt>Data do evento (pesquisa)</dt><dd>${r.d.dataEvento ? fmtData(r.d.dataEvento) : esc(r.d.dataEventoTxt || '—')}</dd></div>
      <div><dt>Ação informada</dt><dd>${esc(r.d.acaoTxt || '—')}</dd></div><div><dt>Nota · recebida em</dt><dd>${r.d.notaStatus === 'valida' ? r.d.nota : esc(r.d.notaTxt || 'vazia')} · ${r.d.respondidoEm ? fmtData(r.d.respondidoEm) : '—'}</dd></div>
      <div><dt>E-mail (só auxiliar)</dt><dd>${esc(r.d.emailMasc || '—')}</dd></div>${r.d.motivo ? `<div><dt>Comentário</dt><dd>${esc(r.d.motivo)}</dd></div>` : ''}</dl>
    ${r.d.acoes.length > 1 ? `<div class="alert alert-warn">A resposta menciona ${r.d.acoes.length} ações. Escolha a ação principal avaliada; a nota conta uma única vez e o texto original é preservado.
      <div class="radios" style="margin-top:8px" id="vinc_principal">${r.d.acoes.map(o => `<label><input type="radio" name="vinc_principal" value="${esc(o)}" ${v.principal === o ? 'checked' : ''}> ${esc(o)}</label>`).join('')}</div><div class="err-msg" id="err_vinc_principal"></div></div>` : ''}
    ${atual ? `<p class="small">Vínculo atual: <b>${atual.id}</b> · ${esc(cli(atual.clienteId)?.nome)} · ${fmtData(dataRef(atual))}</p>` : ''}
    <h3>Sugestões <span class="hint">empresa, data do evento (±3 dias) e tipo de ação; nada é escolhido automaticamente</span></h3>
    <div class="vinc-lista">${sug.length ? sug.map(x => linhaAcaoVinc(byId(DB.acoes, x.id), x.mot)).join('') : '<p class="muted small">Nenhuma ação compatível encontrada. Pesquise abaixo ou mantenha aguardando vínculo.</p>'}</div>
    ${fld('vinc_q', 'Pesquisar outra ação (cliente, chamado ou código)', `<input class="inp" id="vinc_q" value="${esc(v.q)}" autocomplete="off">`, { cls: 'full' })}
    <div class="vinc-lista">${res.filter(a => !sug.some(x => x.id === a.id)).map(a => linhaAcaoVinc(a)).join('')}</div>
    <div class="err-msg" id="err_vinc_sel"></div>
    <label class="check"><input type="checkbox" id="vinc_mem" ${v.memorizar ? 'checked' : ''}> Memorizar que a empresa “${esc(r.d.empresa)}” corresponde ao cliente da ação escolhida (a data do evento continuará sendo conferida)</label>
    ${r.acaoId ? fld('vinc_motivo', 'Motivo da correção', `<input class="inp" id="vinc_motivo" maxlength="160">`, { req: 1, cls: 'full' }) : ''}`;
  const qi = $('#vinc_q'); if (qi && document.activeElement !== qi && v.focoQ) { qi.focus(); qi.setSelectionRange(qi.value.length, qi.value.length); }
}
function confirmarVinculo() {
  const v = ui.vinc, r = byId(DB.csatRespostas, v.rid), e = {};
  if (!v.sel) e.vinc_sel = 'Escolha uma ação nas sugestões ou na pesquisa.';
  if (r.d.acoes.length > 1 && !v.principal) e.vinc_principal = 'Escolha a ação principal avaliada.';
  const mot = $('#vinc_motivo')?.value.trim() || '';
  if (r.acaoId && r.acaoId !== v.sel && mot.length < 5) e.vinc_motivo = 'Informe o motivo da correção (mínimo de 5 caracteres).';
  if (mostrarErros(e, $('#modalRoot'))) return;
  const a = byId(DB.acoes, v.sel), em = new Date().toISOString(), quem = usr().nome, ant = r.acaoId;
  r.acaoId = v.sel; if (r.d.acoes.length > 1) r.acaoPrincipalTxt = v.principal;
  r.hist.push({ em, por: quem, tipo: ant ? 'Correção de vínculo' : 'Vínculo', texto: ant ? `De ${ant} para ${v.sel}. Motivo: ${mot}` : `Vinculada a ${v.sel} (${cli(a.clienteId)?.nome}, ${fmtData(dataRef(a))}).` });
  if ($('#vinc_mem')?.checked && r.d.empresa) DB.csatMapaEmpresas[norm(r.d.empresa)] = a.clienteId;
  salvar(); fecharModal(); toast(a.status === 'realizada' ? 'Vínculo confirmado.' : `Vínculo confirmado. A ação está “${STATUS[a.status]}” e só entra nos indicadores quando for Realizada.`); render();
}
function modalMotivo(titulo, rotulo, botao, aoConfirmar) {
  abrirModal({ titulo, corpo: fld('mm_motivo', rotulo, `<textarea class="inp" id="mm_motivo" maxlength="300"></textarea>`, { req: 1, cls: 'full' }),
    rodape: `<button class="btn" data-a="modal-fechar">Voltar</button><button class="btn btn-p" data-a="mm-ok">${botao}</button>` });
  ui.mmOk = aoConfirmar;
}
function modalConflito(rid) {
  const r = byId(DB.csatRespostas, rid); if (!r || !r.conflito) return;
  const n = r.conflito.d, campos = [['Empresa', 'empresa'], ['Data do evento', 'dataEventoTxt'], ['Nota', 'notaTxt'], ['Comentário', 'motivo'], ['Ação informada', 'acaoTxt'], ['Recomendação', 'recTxt'], ['Respondido em', 'respondidoTxt']];
  abrirModal({ titulo: `Conflito · resposta ${esc(r.respostaId)}`, wide: true,
    corpo: `<p>O lote ${r.conflito.loteId} trouxe conteúdo diferente para a mesma resposta. Os valores atuais continuam valendo até sua decisão; vínculo e exclusão são mantidos.</p>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Campo</th><th>Atual</th><th>Novo arquivo</th></tr></thead><tbody>${campos.map(([t, k]) => `<tr><td>${t}</td><td>${esc(r.d[k] || '—')}</td><td ${String(r.d[k] || '') !== String(n[k] || '') ? 'style="background:var(--warn-bg)"' : ''}>${esc(n[k] || '—')}</td></tr>`).join('')}</tbody></table></div>`,
    rodape: `<button class="btn" data-a="modal-fechar">Decidir depois</button><button class="btn" data-a="conf-manter">Manter versão atual</button><button class="btn btn-p" data-a="conf-aplicar">Aplicar nova versão</button>` });
  ui.confRid = rid;
}
function resolverConflito(aplicar) {
  const r = byId(DB.csatRespostas, ui.confRid), em = new Date().toISOString(), quem = usr().nome;
  if (aplicar) { const ant = r.d.notaTxt; r.d = r.conflito.d; r.hash = r.conflito.hash; if (r.d.acoes.length === 1) r.acaoPrincipalTxt = r.d.acoes[0]; r.hist.push({ em, por: quem, tipo: 'Conflito resolvido', texto: `Nova versão aplicada (lote ${r.conflito.loteId}); nota ${ant || 'vazia'} → ${r.d.notaTxt || 'vazia'}. Vínculo mantido: confira.` }); }
  else r.hist.push({ em, por: quem, tipo: 'Conflito resolvido', texto: `Versão atual mantida; conteúdo do lote ${r.conflito.loteId} descartado.` });
  r.conflito = null; salvar(); fecharModal(); toast('Conflito resolvido.'); render();
}
function modalHistCsat(rid) {
  const r = byId(DB.csatRespostas, rid); if (!r) return;
  abrirModal({ titulo: `Histórico · resposta ${esc(r.respostaId)}`, corpo: `<ul class="hist">${r.hist.slice().reverse().map(h => `<li><time>${fmtDataHora(h.em)}</time><div><b>${esc(h.tipo)}</b> · ${esc(h.por)}<div class="muted">${esc(h.texto)}</div></div></li>`).join('')}</ul>
    ${r.d.recTxt ? `<p class="hint">Recomendação informada (preservada, fora da média): ${esc(r.d.recTxt)}</p>` : ''}`, rodape: '<button class="btn" data-a="modal-fechar">Fechar</button>' });
}
function exportarCsat() {
  if (!pode('csat_exportar')) return toast('Sem permissão para exportar avaliações.', 'err');
  if (!DB.csatRespostas.length) return toast('Nenhuma avaliação importada neste navegador.', 'warn');
  const orig = id => DB.csatOrigens.find(o => o.id === id);
  const sit = r => r.excluida ? 'Excluída' : r.conflito ? 'Conflito' : !r.acaoId ? 'Aguardando vínculo' : r.d.notaStatus !== 'valida' ? (r.d.notaStatus === 'vazia' ? 'Sem nota' : 'Nota inválida') : 'Vinculada';
  const linhas = DB.csatRespostas.map(r => { const a = r.acaoId && byId(DB.acoes, r.acaoId); return [orig(r.origemId)?.nome, CSAT_PUB[r.publico], r.respostaId, r.loteId, r.d.respondidoEm || '', r.d.empresa, r.d.dataEvento || '', r.d.dataEventoTxt, r.d.acaoTxt, r.acaoPrincipalTxt, r.d.notaTxt, r.d.notaStatus === 'valida' ? r.d.nota : null, r.d.motivo, r.d.recTxt, r.d.emailMasc, sit(r), r.teste ? 'Sim' : 'Não', r.excluida?.motivo || '', a ? a.id : '', a ? cli(a.clienteId)?.nome : '', a ? dataRef(a) : '', a ? STATUS[a.status] : '']; });
  const cols = [['Origem', 24], ['Público', 12], ['resposta_id', 10], ['Lote', 8], ['Recebida em', 11, 'data'], ['Empresa informada', 28], ['Data do evento', 11, 'data'], ['Data do evento (original)', 16], ['Ação informada', 30], ['Ação principal', 22], ['Nota original', 10], ['Nota válida (1 a 5)', 10, 'num'], ['Comentário', 30], ['Recomendação (original, fora da média)', 14], ['E-mail (mascarado)', 24], ['Situação', 16], ['Suspeito de teste', 10], ['Motivo da exclusão', 24], ['Ação vinculada', 10], ['Cliente', 24], ['Data efetiva da ação', 11, 'data'], ['Status da ação', 12]].map(([t, w, tipo]) => ({ t, w, tipo }));
  const lotes = DB.csatLotes.map(l => [l.id, l.em.slice(0, 10), l.por, orig(l.origemId)?.nome, l.arquivo, l.k.total, l.k.novos, l.k.iguais, l.k.conflitos, l.k.problemas, l.k.testeExcluidos]);
  baixarXlsx(`avaliacoes_csat_${hojeSP()}.xlsx`, [{ nome: 'Avaliações', ws: criarAba(cols, linhas) }, { nome: 'Lotes', ws: criarAba([['Lote', 8], ['Data', 11, 'data'], ['Usuário', 18], ['Origem', 24], ['Arquivo', 28], ['Total', 8, 'num'], ['Novos', 8, 'num'], ['Já importados', 10, 'num'], ['Conflitos', 9, 'num'], ['Problemas', 9, 'num'], ['Teste excluídos', 10, 'num']].map(([t, w, tipo]) => ({ t, w, tipo })), lotes) }]);
}

/* ----- Eventos ----- */
Object.assign(acoesClique, {
  'ind-tab': el => { ui.indTab = el.dataset.v; render(); },
  'csat-pub': el => { ui.csat.publico = el.dataset.v; render(); },
  'csat-filtros': () => { ui.csat.filtrosAbertos = !ui.csat.filtrosAbertos; render(); },
  'csat-limpar': () => { const p = ui.csat.publico; ui.csat = csatPadrao(); ui.csat.publico = p; ui.csat.filtrosAbertos = true; render(); },
  'csat-chip': el => { ui.csat[el.dataset.k] = ''; if (el.dataset.k === 'clienteId') ui.csat.unidadeId = ''; if (el.dataset.k === 'vinculo') ui.csat.tipoCliente = ''; render(); },
  'csat-view': el => { ui.csatView = el.dataset.v; if (el.dataset.v === 'resumo') ui.csatImp = null; render(); window.scrollTo(0, 0); },
  'csat-importar': () => { if (!xlsxOk()) return toast('Importação indisponível: a biblioteca de planilhas não foi carregada nesta visualização.', 'err'); ui.csatImp = null; ui.csatView = 'importar'; render(); },
  'csat-exportar': () => exportarCsat(),
  'csat-base': el => { ui.csat.base = el.dataset.v; render(); },
  'csat-meta': () => { if (!ehAdm()) return; abrirModal({ titulo: 'Meta do CSAT', corpo: fld('mt_meta', 'Meta da nota média (escala 1 a 5)', `<input class="inp num" id="mt_meta" inputmode="decimal" value="${String(csatMeta()).replace('.', ',')}">`, { req: 1, cls: 'full', hint: 'Vale para Espectadores e RH. Fica salva neste navegador.' }), rodape: '<button class="btn" data-a="modal-fechar">Cancelar</button><button class="btn btn-p" data-a="csat-meta-ok">Salvar meta</button>' }); },
  'csat-meta-ok': () => { const v = parseValor($('#mt_meta').value); if (mostrarErros(isNaN(v) || v < 1 || v > 5 ? { mt_meta: 'Informe um valor entre 1 e 5 (ex.: 4,75).' } : {}, $('#modalRoot'))) return; const nova = Math.round(v * 100) / 100; if (DB.config?.indMetas) { const ano = anoAtual(); DB.config.indMetas.csatAcoes.forEach(x => { if (x.ano === ano && x.status === 'vigente') x.status = 'substituida'; }); DB.config.indMetas.csatAcoes.push({ ano, meta: nova, status: 'vigente', obs: `Alterada de ${fmtMedia(csatMeta())} para ${fmtMedia(nova)} no painel de CSAT.`, em: new Date().toISOString(), por: usr().nome }); } DB.csatMeta = nova; salvar(); fecharModal(); toast('Meta atualizada.'); render(); },
  'csat-ir-aguardando': () => { ui.csatView = 'revisao'; ui.csatRev = { filtro: 'aguardando', lote: '', publico: ui.csat.publico, q: '', pag: 1 }; render(); window.scrollTo(0, 0); },
  'csat-imp-voltar': () => { ui.csatImp.etapa = 'arquivo'; ui.csatImp.linhas = null; render(); },
  'csat-analisar': () => {
    const s = ui.csatImp, e = {};
    if (!s.parsed) e.ci_arquivo = 'Selecione o arquivo exportado em “Exportar (pivot BI)”.';
    const nova = s.origemId === '__nova' || (!DB.csatOrigens.length && !s.origemId);
    if (!s.origemId && DB.csatOrigens.length) e.ci_origem = 'Escolha a origem ou crie uma nova.';
    if (nova && String(s.novaNome || '').trim().length < 3) e.ci_nome = 'Informe o nome da pesquisa/campanha.';
    if (nova && !s.novoPub) e.ci_pub = 'Escolha o público: RH ou Espectadores.';
    if (mostrarErros(e, $('#main'))) return;
    if (nova) s.origemId = '__nova';
    const rec = s.rec;
    if (rec.simples) { $('#ciErr').innerHTML = `<div class="alert alert-err" style="margin-top:14px"><b>Este arquivo não contém as perguntas da pesquisa.</b> Parece ser a exportação simples de respondentes, que não traz as notas. ${esc(CSAT_ORIENT)} Nada foi importado.</div>`; return; }
    const mapa = { ...rec.map };
    if (rec.faltam.length) {
      if (s.etapa !== 'mapear') { s.etapa = 'mapear'; render(); return; }
      const falt = rec.faltam.filter(k => s.mapa[k] === undefined || s.mapa[k] === '');
      if (falt.length) { $('#ciErr').innerHTML = `<div class="alert alert-err" style="margin-top:14px"><b>Importação interrompida.</b> Sem as colunas ${falt.map(k => `“${CSAT_CAMPOS.find(c => c[0] === k)[1]}”`).join(', ')} não é possível calcular o indicador. ${esc(CSAT_ORIENT)} Nada foi importado.</div>`; return; }
      rec.faltam.forEach(k => mapa[k] = +s.mapa[k]);
    }
    const perguntas = CSAT_CAMPOS.filter(c => c[4] && mapa[c[0]] != null).map(c => normCab(s.parsed.cab[mapa[c[0]]]));
    const o = DB.csatOrigens.find(x => x.id === s.origemId);
    if (o && o.perguntas && JSON.stringify(o.perguntas) !== JSON.stringify(perguntas) && !s.confirmaEstrutura) {
      $('#ciErr').innerHTML = `<div class="alert alert-warn" style="margin-top:14px"><b>As perguntas deste arquivo diferem das usadas antes na origem “${esc(o.nome)}”.</b> Confirme apenas se for o mesmo questionário; caso contrário, crie outra origem.<label class="check" style="margin-top:8px"><input type="checkbox" id="ci_confEstr"> Confirmo que é o mesmo questionário</label></div>`;
      $('#ci_confEstr').addEventListener('change', ev => { s.confirmaEstrutura = ev.target.checked; }); return;
    }
    s.perguntas = perguntas; s.mapaFinal = mapa;
    s.linhas = analisarCsat(s.parsed, mapa, s.origemId === '__nova' ? (DB.csatOrigens.find(x => norm(x.nome) === norm(s.novaNome) && x.publico === s.novoPub)?.id || '__nova') : s.origemId);
    if (!s.linhas.length) { $('#ciErr').innerHTML = '<div class="alert alert-err" style="margin-top:14px">A planilha não tem respostas abaixo do cabeçalho. Nada foi importado.</div>'; return; }
    s.etapa = 'previa'; render(); window.scrollTo(0, 0);
  },
  'csat-gravar': () => gravarImportacaoCsat(),
  'rev-filtro': el => { ui.csatRev.filtro = el.dataset.v; ui.csatRev.pag = 1; render(); },
  'rev-pub': el => { ui.csatRev.publico = el.dataset.v; ui.csatRev.pag = 1; render(); },
  'rev-lote': el => { ui.csatView = 'revisao'; ui.csatRev = { ...(ui.csatRev || { publico: '', q: '', pag: 1 }), lote: el.dataset.v, filtro: el.dataset.v ? 'todas' : (ui.csatRev?.filtro || 'aguardando'), pag: 1 }; render(); },
  'rev-pag': el => { ui.csatRev.pag += +el.dataset.v; render(); },
  'rev-vincular': el => { if (!pode('csat_revisar')) return; modalVincular(el.dataset.id); },
  'vinc-ok': () => confirmarVinculo(),
  'vinc-remover': () => { const r = byId(DB.csatRespostas, ui.vinc.rid); const mot = $('#vinc_motivo')?.value.trim() || ''; if (mot.length < 5) return mostrarErros({ vinc_motivo: 'Informe o motivo (mínimo de 5 caracteres).' }, $('#modalRoot')); r.hist.push({ em: new Date().toISOString(), por: usr().nome, tipo: 'Vínculo removido', texto: `Desvinculada de ${r.acaoId}. Motivo: ${mot}` }); r.acaoId = null; salvar(); fecharModal(); toast('Vínculo removido; a resposta voltou a aguardar vínculo.'); render(); },
  'rev-conflito': el => { if (pode('csat_revisar')) modalConflito(el.dataset.id); },
  'conf-manter': () => resolverConflito(false), 'conf-aplicar': () => resolverConflito(true),
  'rev-excluir': el => {
    if (!pode('csat_excluir')) return; const r = byId(DB.csatRespostas, el.dataset.id);
    modalMotivo(r.excluida ? `Reincluir resposta ${esc(r.respostaId)}` : `Excluir resposta ${esc(r.respostaId)} dos cálculos`, r.excluida ? 'Justificativa da reinclusão' : 'Justificativa da exclusão', r.excluida ? 'Reincluir' : 'Excluir dos cálculos', mot => {
      const em = new Date().toISOString(), quem = usr().nome;
      if (r.excluida) { r.hist.push({ em, por: quem, tipo: 'Reinclusão', texto: `Reincluída. Motivo: ${mot}. (Exclusão anterior: ${r.excluida.motivo})` }); r.excluida = null; }
      else { r.excluida = { motivo: mot, em, por: quem }; r.hist.push({ em, por: quem, tipo: 'Exclusão', texto: 'Excluída dos cálculos: ' + mot }); }
      salvar(); fecharModal(); toast('Registro atualizado.'); render();
    });
  },
  'mm-ok': () => { const m = $('#mm_motivo').value.trim(); if (mostrarErros(m.length < 5 ? { mm_motivo: 'Informe a justificativa (mínimo de 5 caracteres).' } : {}, $('#modalRoot'))) return; ui.mmOk && ui.mmOk(m); },
  'rev-hist': el => modalHistCsat(el.dataset.id),
});
document.addEventListener('change', async ev => {
  const t = ev.target;
  if (t.dataset.cs && ui.csat) { ui.csat[t.dataset.cs] = t.value; if (t.dataset.cs === 'clienteId') ui.csat.unidadeId = ''; if (t.dataset.cs === 'vinculo' && t.value !== 'Consultoria') ui.csat.tipoCliente = ''; if (t.dataset.cs === 'categoriaId') ui.csat.tipoAcaoId = ''; const id = t.id; render(); $('#' + id)?.focus(); return; }
  if (t.id === 'ci_arquivo' && ui.csatImp) {
    const f = t.files[0]; if (!f) return; const s = ui.csatImp;
    try { s.parsed = lerPlanilhaCsat(await f.arrayBuffer()); } catch (e) { s.parsed = null; $('#ciErr').innerHTML = '<div class="alert alert-err" style="margin-top:14px">Não foi possível ler o arquivo. Use o Excel gerado em “Exportar (pivot BI)”.</div>'; return; }
    s.arquivo = f.name; s.rec = reconhecerCab(s.parsed.cab); s.mapa = {}; s.etapa = 'arquivo'; s.confirmaEstrutura = false;
    if (!s.novaNome) s.novaNome = sugestaoOrigem(f.name);
    render(); return;
  }
  if (t.dataset.ci && ui.csatImp) { ui.csatImp[t.dataset.ci] = t.value; if (t.dataset.ci === 'origemId') { ui.csatImp.confirmaEstrutura = false; render(); } return; }
  if (t.dataset.ciMap && ui.csatImp) { ui.csatImp.mapa[t.dataset.ciMap] = t.value; return; }
  if (t.dataset.ciTeste && ui.csatImp) { const l = ui.csatImp.linhas.find(x => String(x.linha) === t.dataset.ciTeste); if (l) l.confirmaTeste = t.checked; return; }
  if (t.name === 'vinc_sel' && ui.vinc) { ui.vinc.sel = t.value; return; }
  if (t.name === 'vinc_principal' && ui.vinc) { ui.vinc.principal = t.value; return; }
  if (t.id === 'vinc_mem' && ui.vinc) { ui.vinc.memorizar = t.checked; return; }
});
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.dataset.ci && ui.csatImp && t.type !== 'radio') { ui.csatImp[t.dataset.ci] = t.value; return; }
  if (t.id === 'vinc_q' && ui.vinc) { ui.vinc.q = t.value; ui.vinc.focoQ = true; clearTimeout(tBusca); tBusca = setTimeout(() => { const pos = t.selectionStart; renderVinc(); const n = $('#vinc_q'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }, 200); return; }
  if (t.dataset.rv && ui.csatRev) { ui.csatRev.q = t.value; ui.csatRev.pag = 1; clearTimeout(tBusca); tBusca = setTimeout(() => { const pos = t.selectionStart; render(); const n = $('#rv_q'); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }, 250); }
});
/* ---- src/11_base2.js ---- */
/* ===================== Sistema de Gestão: domínio compartilhado (v6) ===================== */
const CURVAS = ['Ouro', 'Prata', 'Bronze'];
/* Metas de Comitês por curva, válidas a partir de 2027. Não se aplicam a 2026. */
const REGRA_COMITE = { inicio: 2027, Bronze: { n: 2, intervalo: 6 }, Prata: { n: 3, intervalo: 4 }, Ouro: { n: 4, intervalo: 3 } };
const MESES_ANTES_RENOVACAO = 5;
const MODULOS = { acoes: 'Ações de Saúde', comites: 'Comitês de Saúde', sinistro: 'Envio de Sinistralidade' };
const oper = id => byId(DB.operadoras || [], id);
const contr = id => byId(DB.contratos || [], id);
const ehAmil = o => /^amil\b/.test(norm(typeof o === 'string' ? oper(o)?.nome : o?.nome));
const contratosCli = cid => (DB.contratos || []).filter(k => k.clienteId === cid);
const PRODUTOS = { saude: 'Saúde', odonto: 'Odonto' };
const produtoTxt = k => PRODUTOS[k?.produto] || 'Produto a classificar';
const nomeContrato = k => k ? `${oper(k.operadoraId)?.nome || 'Operadora?'} · ${produtoTxt(k)}${k.numero ? ' · ' + k.numero : ''}` : '—';
const prodDoObrig = o => contr(o.contratoId)?.produto || '';
const prodsDoComite = cm => [...new Set((cm.contratoIds || []).map(k => contr(k)?.produto || ''))];
const ym = s => s.slice(0, 7);
const addMesYM = (m, n) => addMeses(m + '-01', n).slice(0, 7);
const difMeses = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7));
/* Data de renovação/aniversário de um contrato num ano (29/02 vira 28/02 em anos não bissextos). */
function renovacaoEm(k, ano) { if (!k || !k.inicioVigencia) return ''; const md = k.inicioVigencia.slice(5); const d = `${ano}-${md}`; return dataValidaTxt(d) ? d : `${ano}-02-28`; }
function dataValidaTxt(s) { if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false; return u2d(d2u(s)) === s; }
function proximaRenovacao(k, ref) { ref = ref || hojeSP(); if (!k || !k.inicioVigencia) return ''; let a = +ref.slice(0, 4); let d = renovacaoEm(k, a); if (d < ref) d = renovacaoEm(k, a + 1); return d; }
function ensureCli(c) {
  if (!c.modulos) c.modulos = { acoes: true, comites: false, sinistro: false };
  if (!c.inativacoes) c.inativacoes = [];
  if (!c.histCad) c.histCad = [];
  if (!c.relacionamento) { const u = DB.unidades.find(x => x.clienteId === c.id); c.relacionamento = { nome: u?.gestorNome || '', email: u?.gestorEmail || '', tel: '' }; }
  if (c.contratoRefId === undefined) c.contratoRefId = '';
  return c;
}
/* Inativação vigente numa data. escopo 'sistema' só considera inativação do cliente inteiro; 'comites' considera as duas. */
function inativacaoVigente(c, escopo, data) {
  data = data || hojeSP();
  return (c?.inativacoes || []).find(i => (escopo === 'comites' || i.escopo === 'sistema') && i.dataEfeito <= data && !(i.reativacao && i.reativacao.data <= data)) || null;
}
const cliAtivo = (c, d) => !inativacaoVigente(c, 'sistema', d);
const cliComitesAtivo = (c, d) => !!c?.modulos?.comites && !inativacaoVigente(c, 'comites', d);
const cliSinistroAtivo = (c, d) => !!c?.modulos?.sinistro && cliAtivo(c, d);
function situacaoCli(c) {
  const s = inativacaoVigente(c, 'sistema'); if (s) return { t: `Inativo desde ${fmtData(s.dataEfeito)}`, cls: 'st-cancelada' };
  const k = inativacaoVigente(c, 'comites'); if (k) return { t: `Ativo · Comitês inativos desde ${fmtData(k.dataEfeito)}`, cls: 'st-pendente' };
  const fut = (c.inativacoes || []).find(i => i.dataEfeito > hojeSP() && !i.reativacao); if (fut) return { t: `Ativo · inativação ${fut.escopo === 'sistema' ? '' : 'de Comitês '}em ${fmtData(fut.dataEfeito)}`, cls: 'st-pendente' };
  return { t: 'Ativo', cls: 'st-realizada' };
}
function histCli(c, tipo, texto) { c.histCad.push({ em: new Date().toISOString(), por: usr().nome, tipo, texto }); }
const curvaCli = c => (c && c.tipoCliente) || '';
const badgeCurva = t => t ? `<span class="badge nodot tc-${t}">${t}</span>` : '<span class="muted">—</span>';
const fmtPctV = (v, dec = 1) => v == null ? '—' : v.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: dec }) + '%';
const razao = (a, b) => b ? a / b * 100 : null;
function resultadoTxt(a, b, rot) { return b ? `${a} de ${b}${rot ? ' ' + rot : ''} — ${fmtPctV(razao(a, b))}` : 'Sem base elegível'; }
const SEM_BASE = 'Sem base elegível';

/* ----- Migração v5: estruturas novas + exemplos fictícios para a base de demonstração ----- */
/* ---- src/11b_cad2.js ---- */
/* ===================== Cadastros compartilhados: operadoras, contratos, participação, inativação ===================== */
function listaOperadoras() {
  const g = pode('cad_gerenciar');
  return `<div class="panel"><div class="tbl-foot" style="border-top:0;border-bottom:1px solid var(--border)"><span>${DB.operadoras.length} operadoras</span>${g ? `<button class="btn btn-p btn-sm" data-a="op-novo">${IC.mais}Nova operadora</button>` : ''}</div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Operadora</th><th class="num">Contratos</th><th>Regra de prazo da sinistralidade</th><th>Situação</th>${g ? '<th class="act"></th>' : ''}</tr></thead><tbody>
    ${DB.operadoras.map(o => `<tr><td><b>${esc(o.nome)}</b>${tagDemo(o)}</td><td class="num">${DB.contratos.filter(k => k.operadoraId === o.id).length}</td><td>${ehAmil(o) ? 'Dia 10 do mês de referência' : '7 dias úteis após bases completas'}</td><td>${o.ativo ? 'Ativa' : '<span class="muted">Inativa</span>'}</td>${g ? `<td class="act"><button class="btn btn-sm" data-a="op-editar" data-id="${o.id}">Editar</button></td>` : ''}</tr>`).join('') || '<tr><td colspan="5" class="muted">Nenhuma operadora.</td></tr>'}</tbody></table></div></div>`;
}
function modalOperadora(o) {
  const n = !o; o = o || { nome: '', ativo: true };
  modalForm(n ? 'Nova operadora' : 'Editar operadora', fld('op_nome', 'Nome', `<input class="inp" id="op_nome" value="${esc(o.nome)}" maxlength="80">`, { req: 1, cls: 'full', hint: 'Nomes iniciados por “Amil” usam o prazo do dia 10 na Sinistralidade.' }) + `<div class="full"><label class="check"><input type="checkbox" id="op_ativo" ${o.ativo ? 'checked' : ''}> Ativa</label></div>`, () => {
    const nome = mv('op_nome'); if (mostrarErros(!nome ? { op_nome: 'Informe o nome.' } : DB.operadoras.some(x => x !== o && norm(x.nome) === norm(nome)) ? { op_nome: 'Operadora já cadastrada.' } : {}, $('#modalRoot'))) return false;
    if (n) DB.operadoras.push({ id: 'o' + Date.now().toString(36), nome, ativo: $('#op_ativo').checked }); else Object.assign(o, { nome, ativo: $('#op_ativo').checked });
    toast('Operadora salva.'); return true;
  });
}
/* Compromissos futuros afetados por uma inativação (apresentados para revisão, nunca removidos silenciosamente). */
function compromissosFuturos(c, escopo, data) {
  const r = [];
  if (escopo === 'sistema') DB.acoes.filter(a => a.clienteId === c.id && ['agendada', ...PRE_AGENDA].includes(a.status) && a.data >= data).forEach(a => r.push({ tipo: 'acao', id: a.id }));
  DB.comites.filter(cm => cm.clienteId === c.id && !cm.retirado && !entregue(cm) && cm.mesRef >= data.slice(0, 7)).forEach(cm => r.push({ tipo: 'comite', id: cm.id }));
  if (escopo === 'sistema') DB.sinObrig.filter(o => o.clienteId === c.id && !o.retirada && !primeiroEnvio(o) && o.refMes >= data.slice(0, 7)).forEach(o => r.push({ tipo: 'sin', id: o.id }));
  return r.map(x => ({ ...x, decisao: null }));
}
const ROT_COMP = { acao: 'Ação de saúde', comite: 'Comitê', sin: 'Obrigação de sinistralidade' };
function descComp(x) {
  if (x.tipo === 'acao') { const a = byId(DB.acoes, x.id); return a ? `${a.id} · ${fmtData(a.data)} · ${tipoA(a.tipoAcaoId)?.nome || ''} (${STATUS[a.status]})` : x.id; }
  if (x.tipo === 'comite') { const cm = comite(x.id); return cm ? `${cm.id} · ${fmtMesLongo(cm.mesRef)} (${situacaoCom(cm).t})` : x.id; }
  const o = sinO(x.id); return o ? `${o.id} · referência ${fmtMes(o.refMes)} · ${nomeContrato(contr(o.contratoId))}` : x.id;
}
/* Pendente de revisão: sem decisão e, no caso de ações, ainda não cancelada/realizada. */
function revisaoPendente(x) { if (x.decisao) return false; if (x.tipo === 'acao') { const a = byId(DB.acoes, x.id); return !!a && ['agendada', ...PRE_AGENDA].includes(a.status); } if (x.tipo === 'comite') { const cm = comite(x.id); return !!cm && !cm.retirado && !entregue(cm); } const o = sinO(x.id); return !!o && !o.retirada && !primeiroEnvio(o); }
function revisoesInativacao() { const r = []; DB.clientes.forEach(c => (c.inativacoes || []).forEach((i, ii) => (i.revisao || []).forEach((x, xi) => { if (revisaoPendente(x)) r.push({ c, i, ii, x, xi }); }))); return r; }
function detalheClienteExtra(c) {
  ensureCli(c);
  const g = pode('cad_gerenciar'), inat = pode('cad_inativar'), s = situacaoCli(c), ks = contratosCli(c.id), h = hojeSP();
  const revs = revisoesInativacao().filter(x => x.c === c);
  return `<div class="sec"><div class="sec-h"><h2>Situação e participação</h2><div class="actions">${g ? `<button class="btn btn-sm" data-a="cli-part" data-id="${c.id}">Editar participação e Relacionamento</button>` : ''}${inat ? `<button class="btn btn-sm" data-a="cli-inativar" data-id="${c.id}">Inativar</button>${(c.inativacoes || []).some(i => !i.reativacao) ? `<button class="btn btn-sm" data-a="cli-reativar" data-id="${c.id}">Reativar</button>` : ''}` : ''}</div></div>
    <dl class="kv"><div><dt>Situação cadastral</dt><dd><span class="badge ${s.cls}">${s.t}</span></dd></div><div><dt>Curva</dt><dd>${badgeCurva(curvaCli(c))}</dd></div>
    <div><dt>Participação nos módulos</dt><dd>${Object.entries(MODULOS).map(([k, t]) => `${c.modulos[k] ? '✓' : '—'} ${t}`).join('<br>')}</dd></div>
    <div><dt>Responsável de Relacionamento</dt><dd>${esc(c.relacionamento.nome || '—')}<div class="l2">${esc([c.relacionamento.tel, c.relacionamento.email].filter(Boolean).join(' · '))}</div></dd></div></dl>
    ${revs.length ? `<div class="alert alert-warn" style="margin-top:12px"><b>${revs.length} compromisso(s) futuro(s) aguardando revisão após inativação.</b><table class="tbl" style="margin-top:8px;background:#fff"><tbody>${revs.map(r => `<tr><td>${ROT_COMP[r.x.tipo]}</td><td>${r.x.tipo === 'acao' ? `<a href="#acao-${r.x.id}">${esc(descComp(r.x))}</a>` : r.x.tipo === 'comite' ? `<a href="#comite-${r.x.id}">${esc(descComp(r.x))}</a>` : `<a href="#sin-${r.x.id}">${esc(descComp(r.x))}</a>`}</td>
      <td class="act nowrap">${ehAdm() || (r.x.tipo === 'acao' ? pode('acoes_cancelar') : r.x.tipo === 'sin' ? pode('sin_gerenciar') : false) ? `<button class="btn btn-sm" data-a="rv-manter" data-c="${c.id}" data-i="${r.ii}" data-x="${r.xi}">Manter</button> ${r.x.tipo === 'acao' ? `<a class="btn btn-sm" href="#acao-${r.x.id}">Abrir para cancelar</a>` : `<button class="btn btn-sm btn-d" data-a="rv-retirar" data-c="${c.id}" data-i="${r.ii}" data-x="${r.xi}">Retirar</button>`}` : '<span class="muted small">revisão do ADM</span>'}</td></tr>`).join('')}</tbody></table></div>` : ''}</div>
  <div class="sec"><div class="sec-h"><h2>Operadoras e contratos</h2>${g ? `<button class="btn btn-sm btn-p" data-a="ct-novo" data-id="${c.id}">${IC.mais}Novo contrato</button>` : ''}</div>
    ${ks.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Operadora</th><th>Contrato</th><th>Início da vigência</th><th>Próxima renovação</th><th class="num">Break-even</th><th>Planejamento</th>${g ? '<th class="act"></th>' : ''}</tr></thead><tbody>
    ${ks.map(k => `<tr><td><b>${esc(oper(k.operadoraId)?.nome)}</b>${k.ativo === false ? ' <span class="tag">inativo</span>' : ''}</td><td>${esc(k.numero || '—')}</td><td>${k.inicioVigencia ? fmtData(k.inicioVigencia) : '—'}</td><td>${k.inicioVigencia ? fmtData(proximaRenovacao(k, h)) : '—'}</td><td class="num">${k.breakEven != null ? fmtPctV(k.breakEven) : '<span class="badge st-pendente">Não cadastrado</span>'}</td>
      <td>${c.contratoRefId === k.id ? '<span class="badge st-agendada nodot">Contrato de referência</span>' : g ? `<button class="linkbtn" data-a="ct-ref" data-id="${k.id}">Usar como referência</button>` : '—'}</td>${g ? `<td class="act"><button class="btn btn-sm" data-a="ct-editar" data-id="${k.id}">Editar</button></td>` : ''}</tr>`).join('')}</tbody></table></div>
    <p class="hint" style="margin-top:6px">O contrato de referência orienta o planejamento anual dos Comitês (um comitê 5 meses antes da renovação). As demais vigências ficam para consulta. Cada comitê guarda a referência usada.</p>` : '<p class="muted">Nenhum contrato cadastrado.</p>'}</div>
  <div class="sec"><div class="sec-h"><h2>Histórico cadastral</h2></div>${c.histCad.length ? `<ul class="hist">${c.histCad.slice().reverse().map(x => `<li><b>${esc(x.tipo)}</b> — ${esc(x.texto)}<div class="l2">${fmtDataHora(x.em)} · ${esc(x.por)}</div></li>`).join('')}</ul>` : '<p class="muted">Sem registros.</p>'}</div>`;
}
function modalParticipacao(c) {
  const ks = contratosCli(c.id);
  modalForm(`Participação e Relacionamento · ${esc(c.nome)}`, `<div class="fld full"><span class="lbl">Participação ativa nos módulos</span>${Object.entries(MODULOS).map(([k, t]) => `<label class="check" style="display:flex;padding:3px 0"><input type="checkbox" data-mod="${k}" ${c.modulos[k] ? 'checked' : ''}> ${t}</label>`).join('')}<div class="hint">Para encerrar Comitês com data de efeito e motivo, use “Inativar”.</div></div>
    ${fld('pr_ref', 'Contrato de referência do planejamento', `<select class="inp" id="pr_ref">${opts(ks.map(k => [k.id, nomeContrato(k)]), c.contratoRefId, 'Não definido')}</select>`, { cls: 'full' })}
    ${fld('pr_nome', 'Responsável de Relacionamento', `<input class="inp" id="pr_nome" value="${esc(c.relacionamento.nome)}" maxlength="80">`, { cls: 'c6' })}${fld('pr_tel', 'Telefone', `<input class="inp" id="pr_tel" value="${esc(c.relacionamento.tel)}" maxlength="20">`, { cls: 'c6' })}
    ${fld('pr_email', 'E-mail', `<input class="inp" id="pr_email" type="email" value="${esc(c.relacionamento.email)}" maxlength="120">`, { cls: 'full' })}`, () => {
    const e = {}; if (mv('pr_email') && !emailOk(mv('pr_email'))) e.pr_email = 'E-mail inválido.'; if (mostrarErros(e, $('#modalRoot'))) return false;
    const mods = {}; $$('[data-mod]').forEach(x => mods[x.dataset.mod] = x.checked);
    const mud = [];
    Object.keys(MODULOS).forEach(k => { if (!!c.modulos[k] !== mods[k]) mud.push(`${MODULOS[k]}: ${mods[k] ? 'ativado' : 'desativado'}`); });
    if (mods.comites && !c.modulos.comites) c.comitesDesde = hojeSP();
    if (c.contratoRefId !== mv('pr_ref')) mud.push(`Contrato de referência: ${nomeContrato(contr(c.contratoRefId))} → ${nomeContrato(contr(mv('pr_ref')))} (comitês já gravados mantêm a referência usada)`);
    const rel = { nome: mv('pr_nome'), tel: mv('pr_tel'), email: mv('pr_email') }; if (JSON.stringify(rel) !== JSON.stringify(c.relacionamento)) mud.push(`Relacionamento: ${rel.nome || '—'}`);
    c.modulos = mods; c.contratoRefId = mv('pr_ref'); c.relacionamento = rel;
    if (mud.length) histCli(c, 'Participação', mud.join('; ') + '.');
    toast('Cadastro atualizado.'); return true;
  });
}
function modalContrato(k, clienteId) {
  const n = !k; k = k || { operadoraId: '', numero: '', inicioVigencia: '', breakEven: null, ativo: true };
  modalForm(n ? 'Novo contrato' : 'Editar contrato', fld('ct_op', 'Operadora', `<select class="inp" id="ct_op">${opts(DB.operadoras.filter(o => o.ativo || o.id === k.operadoraId).map(o => [o.id, o.nome]), k.operadoraId)}</select>`, { req: 1, cls: 'c6' }) +
    fld('ct_num', 'Número/identificação', `<input class="inp" id="ct_num" value="${esc(k.numero)}" maxlength="40">`, { cls: 'c6' }) +
    fld('ct_ini', 'Início da vigência (aniversário)', `<input type="date" class="inp" id="ct_ini" value="${k.inicioVigencia}">`, { req: 1, cls: 'c6', hint: 'Define a renovação anual usada no planejamento.' }) +
    fld('ct_be', 'Break-even (%)', `<input class="inp num" id="ct_be" inputmode="decimal" value="${k.breakEven != null ? String(k.breakEven).replace('.', ',') : ''}">`, { cls: 'c6', hint: 'Sem valor: Sinistro Linear fica “a revisar”.' }) +
    `<div class="full"><label class="check"><input type="checkbox" id="ct_ativo" ${k.ativo !== false ? 'checked' : ''}> Contrato ativo</label></div>`, () => {
    const d = { operadoraId: mv('ct_op'), numero: mv('ct_num'), inicioVigencia: mv('ct_ini'), ativo: $('#ct_ativo').checked }, bv = mv('ct_be'), e = {};
    d.breakEven = bv ? parseValor(bv) : null; if (!d.operadoraId) e.ct_op = 'Selecione.'; if (!d.inicioVigencia) e.ct_ini = 'Informe a data.'; if (bv && (isNaN(d.breakEven) || d.breakEven <= 0 || d.breakEven > 200)) e.ct_be = 'Percentual inválido.';
    if (mostrarErros(e, $('#modalRoot'))) return false;
    const c = cli(n ? clienteId : k.clienteId);
    if (n) { const nk = { id: 'k' + Date.now().toString(36), clienteId, ...d, hist: [] }; DB.contratos.push(nk); histCli(c, 'Contrato', `Incluído: ${nomeContrato(nk)}.`); if (!c.contratoRefId) c.contratoRefId = nk.id; }
    else { const mud = Object.keys(d).filter(x => String(k[x] ?? '') !== String(d[x] ?? '')); if (mud.length) { const t = mud.map(x => `${x}: ${k[x] ?? '—'} → ${d[x] ?? '—'}`).join('; '); k.hist = [...(k.hist || []), { em: new Date().toISOString(), por: usr().nome, texto: t }]; histCli(c, 'Contrato', `${nomeContrato(k)} — ${t}. Registros já criados mantêm os valores usados.`); } Object.assign(k, d); }
    toast('Contrato salvo.'); return true;
  });
}
function modalInativar(c) {
  const h = hojeSP();
  modalForm(`Inativar · ${esc(c.nome)}`, `<div class="fld full"><span class="lbl">Abrangência <span class="req">*</span></span><div class="radios" id="in_esc"><label><input type="radio" name="in_esc" value="sistema"> Cliente no sistema inteiro</label><label><input type="radio" name="in_esc" value="comites"> Somente o acompanhamento de Comitês</label></div><div class="err-msg" id="err_in_esc"></div></div>
    ${fld('in_data', 'Data de efeito', `<input type="date" class="inp" id="in_data" value="${h}">`, { req: 1, cls: 'c6' })}${fld('in_mot', 'Motivo', `<textarea class="inp" id="in_mot" maxlength="400"></textarea>`, { req: 1, cls: 'full' })}
    <p class="full hint">Registros anteriores não são excluídos. Os compromissos futuros a partir da data de efeito serão listados para revisão; nada desaparece automaticamente.</p>`, () => {
    const esc_ = $('input[name=in_esc]:checked')?.value, d = mv('in_data'), m = mv('in_mot'), e = {};
    if (!esc_) e.in_esc = 'Escolha a abrangência.'; if (!d) e.in_data = 'Informe a data.'; if (m.length < 10) e.in_mot = 'Informe o motivo (mínimo de 10 caracteres).';
    if (esc_ && (c.inativacoes || []).some(i => !i.reativacao && (i.escopo === 'sistema' || i.escopo === esc_))) e.in_esc = 'Já existe inativação ativa com esta abrangência.';
    if (mostrarErros(e, $('#modalRoot'))) return false;
    const rev = compromissosFuturos(c, esc_, d);
    c.inativacoes.push({ escopo: esc_, dataEfeito: d, motivo: m, em: new Date().toISOString(), por: usr().nome, reativacao: null, revisao: rev });
    histCli(c, 'Inativação', `${esc_ === 'sistema' ? 'Cliente inativado no sistema' : 'Acompanhamento de Comitês inativado'} a partir de ${fmtData(d)}. Motivo: ${m}. ${rev.length} compromisso(s) futuro(s) para revisão.`);
    toast(rev.length ? `Inativação registrada. ${rev.length} compromisso(s) futuro(s) aguardam revisão.` : 'Inativação registrada.', rev.length ? 'warn' : ''); return true;
  });
}
function modalReativar(c) {
  const ab = (c.inativacoes || []).filter(i => !i.reativacao);
  modalForm(`Reativar · ${esc(c.nome)}`, fld('ra_qual', 'Inativação a encerrar', `<select class="inp" id="ra_qual">${opts(ab.map(i => [c.inativacoes.indexOf(i), `${i.escopo === 'sistema' ? 'Cliente inteiro' : 'Comitês'} desde ${fmtData(i.dataEfeito)}`]), ab.length === 1 ? c.inativacoes.indexOf(ab[0]) : '')}</select>`, { req: 1, cls: 'full' }) +
    fld('ra_data', 'Data da reativação', `<input type="date" class="inp" id="ra_data" value="${hojeSP()}">`, { req: 1, cls: 'c6' }) + fld('ra_mot', 'Motivo', `<textarea class="inp" id="ra_mot" maxlength="400"></textarea>`, { req: 1, cls: 'full' }) +
    '<p class="full hint">Na reativação de Comitês no meio do ano, gere a proposta anual: os meses restantes aparecem para validação do ADM, sem regra automática de proporcionalidade.</p>', () => {
    const q = mv('ra_qual'), d = mv('ra_data'), m = mv('ra_mot'), e = {};
    if (q === '') e.ra_qual = 'Selecione.'; if (!d) e.ra_data = 'Informe a data.'; if (m.length < 10) e.ra_mot = 'Informe o motivo (mínimo de 10 caracteres).';
    const i = c.inativacoes[+q]; if (i && d && d < i.dataEfeito) e.ra_data = 'Anterior à data de efeito da inativação.';
    if (mostrarErros(e, $('#modalRoot'))) return false;
    i.reativacao = { data: d, motivo: m, em: new Date().toISOString(), por: usr().nome }; if (i.escopo === 'comites' || c.modulos.comites) c.comitesDesde = d;
    histCli(c, 'Reativação', `${i.escopo === 'sistema' ? 'Cliente' : 'Acompanhamento de Comitês'} reativado em ${fmtData(d)}. Motivo: ${m}.`); toast('Reativação registrada.'); return true;
  });
}
function modalContatosUnidade(u) {
  const L = (u.contatosExtras || []).concat([{ nome: '', cargo: '', tel: '', email: '' }, { nome: '', cargo: '', tel: '', email: '' }]);
  modalForm(`Contatos adicionais · ${esc(u.nome)}`, `<p class="full hint">O contato principal e o endereço ficam em “Editar”. Linhas sem nome são descartadas.</p>` + L.map((x, i) => `<div class="full grid" style="gap:8px">${['nome', 'cargo', 'tel', 'email'].map(k => `<div class="fld c3"><label for="uc_${i}_${k}">${{ nome: 'Nome', cargo: 'Cargo/área', tel: 'Telefone', email: 'E-mail' }[k]}</label><input class="inp" id="uc_${i}_${k}" data-uc="${i}" data-k="${k}" value="${esc(x[k] || '')}" maxlength="120"></div>`).join('')}</div>`).join(''), () => {
    const R = L.map((_, i) => ({ nome: mv(`uc_${i}_nome`), cargo: mv(`uc_${i}_cargo`), tel: mv(`uc_${i}_tel`), email: mv(`uc_${i}_email`) })).filter(x => x.nome), e = {};
    R.forEach((x, i) => { if (x.email && !emailOk(x.email)) e[`uc_${i}_email`] = 'E-mail inválido.'; }); if (mostrarErros(e, $('#modalRoot'))) return false;
    u.contatosExtras = R; histCli(cli(u.clienteId), 'Contatos', `Contatos adicionais da unidade ${u.nome} atualizados (${R.length}).`); toast('Contatos salvos.'); return true;
  });
}
Object.assign(acoesClique, {
  'op-novo': () => modalOperadora(null), 'op-editar': el => modalOperadora(oper(el.dataset.id)),
  'cli-part': el => modalParticipacao(cli(el.dataset.id)), 'cli-inativar': el => modalInativar(cli(el.dataset.id)), 'cli-reativar': el => modalReativar(cli(el.dataset.id)),
  'ct-novo': el => modalContrato(null, el.dataset.id), 'ct-editar': el => modalContrato(contr(el.dataset.id)),
  'ct-ref': el => { const k = contr(el.dataset.id), c = cli(k.clienteId); histCli(c, 'Contrato de referência', `${nomeContrato(contr(c.contratoRefId))} → ${nomeContrato(k)}. Comitês já gravados mantêm a referência usada.`); c.contratoRefId = k.id; salvar(); render(); toast('Contrato de referência atualizado.'); },
  'cad-uni-contatos': el => modalContatosUnidade(uni(el.dataset.id)),
  'rv-manter': el => { const c = cli(el.dataset.c), x = c.inativacoes[+el.dataset.i].revisao[+el.dataset.x]; x.decisao = { tipo: 'mantido', em: new Date().toISOString(), por: usr().nome }; histCli(c, 'Revisão de inativação', `${ROT_COMP[x.tipo]} ${x.id} mantido.`); salvar(); render(); },
  'rv-retirar': el => { const c = cli(el.dataset.c), x = c.inativacoes[+el.dataset.i].revisao[+el.dataset.x]; modalMotivo('Retirar compromisso', 'Motivo', 'Retirar', m => {
    const em = new Date().toISOString();
    if (x.tipo === 'comite') { const cm = comite(x.id); cm.retirado = { motivo: 'Inativação do cliente: ' + m, em, por: usr().nome }; histCom(cm, 'Retirado', 'Revisão de inativação: ' + m); }
    if (x.tipo === 'sin') { const o = sinO(x.id); o.retirada = { motivo: m, em, por: usr().nome }; histSin(o, 'Retirada', 'Revisão de inativação: ' + m); }
    x.decisao = { tipo: 'retirado', em, por: usr().nome, motivo: m }; histCli(c, 'Revisão de inativação', `${ROT_COMP[x.tipo]} ${x.id} retirado: ${m}`); salvar(); fecharModal(); render(); }); },
});
/* ---- src/12_comites.js ---- */
/* ===================== Comitês de Saúde: modelo, regras e cálculos ===================== */
const ANDAMENTO_COM = { planejado: 'Planejado', preparacao: 'Em preparação', agendado: 'Agendado' };
const CHECK_COM = [['bases', 'Bases necessárias recebidas'], ['analise', 'Análise concluída'], ['material', 'Material revisado'], ['convite', 'Convite enviado']];
const FALHA_MAST_CAT = { processo: 'Processo', agenda: 'Agenda' };
const FALHA_OP_MOTIVO = { base: 'Base não fornecida', incompleta: 'Informações incompletas', acesso: 'Senha/acesso indisponível', outros: 'Outros' };
const ENC_STATUS = { pendente: 'Pendente', andamento: 'Em andamento', concluido: 'Concluído' };
const comite = id => byId(DB.comites || [], id);
function novoComiteBase(o) {
  DB.seqComite = (DB.seqComite || 0) + 1;
  const c = cli(o.clienteId);
  return Object.assign({
    id: 'CM-' + pad(DB.seqComite, 4), clienteId: o.clienteId, unidadeIds: [], ano: +o.mesRef.slice(0, 4), mesRef: o.mesRef,
    classificacao: curvaCli(c), contratoIds: contratosCli(o.clienteId).filter(k => k.ativo !== false).map(k => k.id), contratoRefId: c?.contratoRefId || '',
    renovacaoRef: '', metaAnual: null, intervalo: null, origem: 'manual', objetivo: '', periodoDe: '', periodoAte: '', responsavel: '', apresentadores: '',
    contatosCliente: '', relacionamento: c?.relacionamento?.nome || '', data: '', inicio: '', fim: '', modalidade: '', endereco: '', link: '', material: '', observacoes: '',
    andamento: 'planejado', checklist: Object.fromEntries(CHECK_COM.map(([k]) => [k, { ok: false, resp: '', data: '', obs: '' }])),
    entregas: [], falha: null, retirado: null, revisao: null, encaminhamentos: [], csatLegado: '', hist: [],
  }, o);
}
function histCom(cm, tipo, texto) { cm.hist.push({ em: new Date().toISOString(), por: usr().nome, tipo, texto }); }
/* ----- Situação derivada ----- */
const entregue = cm => (cm.entregas || []).length > 0;
const temApresentacao = cm => (cm.entregas || []).some(e => e.tipo === 'apresentacao');
const dataApresentacao = cm => (cm.entregas || []).find(e => e.tipo === 'apresentacao')?.data || '';
const primeiraEntrega = cm => (cm.entregas || []).slice().sort((a, b) => (a.data || a.mes || '').localeCompare(b.data || b.mes || ''))[0] || null;
function falhaOpCompleta(f) { return !!f && f.tipo === 'operadora' && (f.operadoraIds || []).length > 0 && !!f.motivo && String(f.justificativa || '').trim().length >= 10 && !!f.dataSolicitacao && String(f.tentativas || '').trim().length >= 5; }
const exclusaoOpAtiva = cm => !cm.retirado && !entregue(cm) && falhaOpCompleta(cm.falha) && !cm.falha.resolvida;
const opIncompleta = cm => !cm.retirado && !entregue(cm) && cm.falha?.tipo === 'operadora' && !cm.falha.resolvida && !falhaOpCompleta(cm.falha);
const falhaMastAtiva = cm => !cm.retirado && !entregue(cm) && cm.falha?.tipo === 'mast' && !cm.falha.resolvida;
function situacaoCom(cm) {
  const h = hojeSP().slice(0, 7);
  if (cm.retirado) return { k: 'retirado', t: 'Retirado', cls: 'st-cancelada nodot', d: 'Retirado do planejamento; fora dos indicadores.' };
  if (temApresentacao(cm)) return { k: 'apresentado', t: 'Apresentado', cls: 'st-realizada', d: 'Realizado com reunião/apresentação. Conta como entrega e tem CSAT.' };
  if (entregue(cm)) return { k: 'email', t: 'Enviado por e-mail', cls: 'st-realizada', d: 'Realizado para indicador: material enviado por e-mail. Conta como entrega; sem CSAT.' };
  if (exclusaoOpAtiva(cm)) return { k: 'operadora', t: 'Não realizado · operadora', cls: 'st-cancelada', d: 'Falha da operadora justificada: fora do denominador do cumprimento Mast.' };
  if (opIncompleta(cm)) return { k: 'opIncompleta', t: 'Justificativa pendente', cls: 'st-pendente', d: 'Falha da operadora sem justificativa completa: continua no denominador.' };
  if (falhaMastAtiva(cm)) return { k: 'mast', t: 'Não realizado · Mast', cls: 'st-cancelada', d: 'Falha Mast (processo ou agenda): permanece no denominador.' };
  if (cm.revisao) return { k: 'revisar', t: 'Importado · revisar', cls: 'st-pendente', d: 'Registro do cronograma histórico sem significado definido.' };
  if (cm.mesRef < h || (cm.data && cm.data < hojeSP())) return { k: 'semresultado', t: 'Sem resultado', cls: 'st-pendente', d: `Estava ${(ANDAMENTO_COM[cm.andamento] || 'Planejado').toLowerCase()}; o mês ou a data já passou e o resultado não foi registrado.`, and: cm.andamento };
  return { k: cm.andamento || 'planejado', t: ANDAMENTO_COM[cm.andamento] || 'Planejado', cls: cm.andamento === 'agendado' ? 'st-agendada' : 'st-planejado', d: '' };
}
const badgeCom = cm => { const s = situacaoCom(cm); return `<span class="badge ${s.cls}" ${s.d ? `title="${esc(s.d)}"` : ''}>${s.t}</span>`; };
function quandoCom(cm) {
  const ap = dataApresentacao(cm), pe = primeiraEntrega(cm);
  if (ap) return fmtData(ap); if (pe) return pe.data ? fmtData(pe.data) : 'Mês ' + fmtMes(pe.mes || cm.mesRef);
  if (cm.data) return fmtData(cm.data) + (cm.inicio ? ' ' + cm.inicio : '');
  return 'Previsto para ' + fmtMesLongo(cm.mesRef).toLowerCase();
}
/* ----- Filtros e indicadores ----- */
function comNoFiltro(cm, f) {
  if (cm.retirado) return false;
  if (f.mesDe && cm.mesRef < f.mesDe) return false; if (f.mesAte && cm.mesRef > f.mesAte) return false;
  if (f.clienteId && cm.clienteId !== f.clienteId) return false;
  if (f.unidadeId && !(cm.unidadeIds || []).includes(f.unidadeId)) return false;
  if (f.curva && cm.classificacao !== f.curva) return false;
  if (f.operadoraId && !(cm.contratoIds || []).some(k => contr(k)?.operadoraId === f.operadoraId)) return false;
  if (f.produto && !prodsDoComite(cm).includes(f.produto === 'sem' ? '' : f.produto)) return false;
  return true;
}
/* Cumprimento Mast = entregues ÷ (previstos − excluídos por falha justificada da operadora). Impacto = excluídos ÷ previstos.
   População: compromissos previstos (mês de referência do planejamento) no período. */
function calcComites(f) {
  const L = (DB.comites || []).filter(cm => comNoFiltro(cm, f)), h = hojeSP().slice(0, 7);
  const ap = L.filter(temApresentacao), em = L.filter(cm => entregue(cm) && !temApresentacao(cm));
  const excl = L.filter(exclusaoOpAtiva), mast = L.filter(falhaMastAtiva), opInc = L.filter(opIncompleta);
  const abertos = L.filter(cm => !entregue(cm) && !exclusaoOpAtiva(cm) && !falhaMastAtiva(cm) && !opIncompleta(cm));
  const entregues = ap.length + em.length, denom = L.length - excl.length;
  return { L, previstos: L.length, ap, em, entregues, excl, mast, opInc, abertos, abertosVencidos: abertos.filter(cm => cm.mesRef < h), abertosNoMes: abertos.filter(cm => cm.mesRef >= h),
    cumprimento: denom > 0 ? entregues / denom * 100 : null, denom, impacto: L.length ? excl.length / L.length * 100 : null,
    parcial: !!(f.mesAte ? f.mesAte >= h : true) };
}
/* Volume de produção: pela data efetiva (apresentação ou envio). */
function producaoComites(f) {
  const r = { ap: 0, em: 0 };
  (DB.comites || []).filter(cm => !cm.retirado && comNoFiltro(cm, { ...f, mesDe: '', mesAte: '' })).forEach(cm => {
    const a = cm.entregas.find(e => e.tipo === 'apresentacao'); const e = !a && cm.entregas[0];
    const x = a || e; if (!x) return; const m = (x.data || '').slice(0, 7) || x.mes || cm.mesRef;
    if ((!f.mesDe || m >= f.mesDe) && (!f.mesAte || m <= f.mesAte)) a ? r.ap++ : r.em++;
  });
  return r;
}
/* CSAT dos comitês: média por comitê (notas válidas de conteúdo e clareza) e consolidado pela média das médias. */
function respostasComite(id) { return (DB.comCsat?.respostas || []).filter(r => r.comiteId === id && !r.excluida && !r.teste); }
function mediaComite(cm) {
  if (!temApresentacao(cm)) return null;
  const notas = []; respostasComite(cm.id).forEach(r => { ['conteudo', 'clareza'].forEach(k => { if (r.d[k]?.status === 'valida') notas.push(r.d[k].valor); }); });
  return notas.length ? { media: notas.reduce((s, v) => s + v, 0) / notas.length, n: notas.length, resp: respostasComite(cm.id).length } : null;
}
const csatComiteMeta = () => DB.config?.metas?.csatComite ?? 4;
function calcCsatComites(f) {
  const L = (DB.comites || []).filter(cm => temApresentacao(cm) && comNoFiltro(cm, { ...f, mesDe: '', mesAte: '' }) && (() => { const m = dataApresentacao(cm).slice(0, 7) || cm.mesRef; return (!f.mesDe || m >= f.mesDe) && (!f.mesAte || m <= f.mesAte); })());
  const av = L.map(cm => ({ cm, r: mediaComite(cm) })).filter(x => x.r);
  return { apresentados: L.length, avaliados: av, media: av.length ? av.reduce((s, x) => s + x.r.media, 0) / av.length : null };
}
/* ----- Planejamento anual (regras a partir de 2027) ----- */
function mesAncora(k, ano) {
  let r = renovacaoEm(k, ano); if (!r) return null;
  let a = addMesYM(ym(r), -MESES_ANTES_RENOVACAO);
  if (+a.slice(0, 4) !== ano) { r = renovacaoEm(k, ano + 1); a = addMesYM(ym(r), -MESES_ANTES_RENOVACAO); }
  return { mes: a, renovacao: r };
}
function mesesPlanejados(curva, k, ano) {
  const regra = REGRA_COMITE[curva], anc = mesAncora(k, ano); if (!regra || !anc) return null;
  const m0 = +anc.mes.slice(5, 7) - 1;
  const ms = []; for (let j = 0; j < regra.n; j++) ms.push(`${ano}-${pad(((m0 + j * regra.intervalo) % 12) + 1, 2)}`);
  return { meses: ms.sort(), ancora: anc.mes, renovacao: anc.renovacao, regra };
}
/* v8.0: cliente sem contrato de Saúde ativo (somente Odonto) não tem meta de comitês. */
const somenteOdonto = cid => { const ks = contratosCli(cid).filter(k => k.ativo !== false); return ks.length > 0 && !ks.some(k => k.produto === 'saude') && ks.some(k => k.produto === 'odonto'); };
/* Meta anual de comitês do cliente (por cliente, nunca por produto). null = sem regra (antes de 2027 ou curva não cadastrada); 0 = somente Odonto. */
function metaComitesCli(c, ano) { if (ano < REGRA_COMITE.inicio) return null; if (!contratosCli(c.id).some(k => k.ativo !== false && k.produto === 'saude')) return 0; return REGRA_COMITE[curvaCli(c)]?.n ?? null; }
function propostaAnual(ano) {
  const h = hojeSP().slice(0, 7), linhas = [];
  DB.clientes.filter(c => c.modulos?.comites).sort((a, b) => a.nome.localeCompare(b.nome)).forEach(c => {
    const exist = DB.comites.filter(cm => cm.clienteId === c.id && cm.ano === ano && !cm.retirado);
    const base = { clienteId: c.id, curva: curvaCli(c), contratoRefId: c.contratoRefId, existentes: exist.length };
    if (inativacaoVigente(c, 'comites', `${ano}-01-01`)) return linhas.push({ ...base, revisar: 'Cliente inativo em Comitês no início do ano.', itens: [] });
    if (!CURVAS.includes(base.curva)) return linhas.push({ ...base, revisar: 'Classificação Ouro, Prata ou Bronze não cadastrada.', itens: [] });
    if (somenteOdonto(c.id)) return linhas.push({ ...base, revisar: 'Cliente somente com Odonto: não tem meta de comitês (mantém o acompanhamento mensal de sinistralidade quando contratado).', semMeta: true, itens: [] });
    const k = contr(c.contratoRefId); if (!k || !k.inicioVigencia) return linhas.push({ ...base, revisar: 'Contrato de referência (com início de vigência) não definido no cadastro do cliente.', itens: [] });
    if (k.produto !== 'saude') return linhas.push({ ...base, revisar: 'O contrato de referência precisa ser de Saúde (a regra de antecedência da renovação vale só para Saúde).', itens: [] });
    const p = mesesPlanejados(base.curva, k, ano);
    const inat = (c.inativacoes || []).find(i => !i.reativacao && i.dataEfeito.slice(0, 4) === String(ano));
    const desde = c.comitesDesde && c.comitesDesde.slice(0, 4) === String(ano) ? c.comitesDesde.slice(0, 7) : '';
    let vagas = p.regra.n - exist.length;
    const itens = p.meses.map(m => {
      const it = { mes: m, sel: true, avisos: [] };
      if (exist.some(cm => cm.mesRef === m)) { it.sel = false; it.existe = true; it.avisos.push('Já existe comitê neste mês'); return it; }
      if (m < h) { it.sel = false; it.avisos.push('Mês já passou'); }
      if (desde && m < desde) { it.sel = false; it.avisos.push('Anterior à inclusão do cliente em Comitês — validar'); }
      if (inat && m >= ym(inat.dataEfeito)) { it.sel = false; it.avisos.push('Após a inativação programada — validar'); }
      if (it.sel) { if (vagas <= 0) { it.sel = false; it.avisos.push('Meta anual já coberta pelos comitês existentes'); } else vagas--; }
      return it;
    });
    linhas.push({ ...base, ...p, itens, parcial: !!(desde || inat) });
  });
  return linhas;
}
function gravarProposta(ano, prop) {
  let n = 0;
  prop.forEach(l => l.itens.filter(i => i.sel && !i.existe).forEach(i => {
    if (DB.comites.some(cm => cm.clienteId === l.clienteId && cm.mesRef === i.mes && !cm.retirado)) return; // evita duplicar ao gerar de novo
    const c = cli(l.clienteId);
    const cm = novoComiteBase({ clienteId: l.clienteId, mesRef: i.mes, origem: 'planejamento', classificacao: l.curva, contratoRefId: l.contratoRefId, renovacaoRef: l.renovacao, metaAnual: l.regra.n, intervalo: l.regra.intervalo, relacionamento: c.relacionamento?.nome || '' });
    histCom(cm, 'Planejamento', `Gerado na proposta ${ano}: curva ${l.curva} (meta ${l.regra.n}/ano, a cada ${l.regra.intervalo} meses), contrato de referência ${nomeContrato(contr(l.contratoRefId))} com renovação em ${fmtData(l.renovacao)}; mês-âncora ${fmtMes(l.ancora)} (5 meses antes).${i.mes !== i.mesOrig && i.mesOrig ? ` Mês ajustado na revisão: de ${fmtMes(i.mesOrig)} para ${fmtMes(i.mes)}.` : ''}`);
    DB.comites.push(cm); n++;
  }));
  return n;
}
function metaAnualComites(ano, f = {}) {
  let total = 0, clientes = 0;
  DB.clientes.filter(c => (!f.clienteId || c.id === f.clienteId)).forEach(c => {
    const cms = DB.comites.filter(cm => cm.clienteId === c.id && cm.ano === ano && !cm.retirado && (!f.curva || cm.classificacao === f.curva));
    const m = cms.find(cm => cm.metaAnual)?.metaAnual; if (m) { total += m; clientes++; }
  });
  return { total, clientes };
}
/* ----- Exemplos fictícios (2026 histórico, sem aplicar as regras de 2027) ----- */
/* ---- src/12b_comites_ui.js ---- */
/* ===================== Comitês de Saúde: telas ===================== */
const anoAtual = () => +hojeSP().slice(0, 4);
function comPadrao() { return { tab: 'carteira', ano: anoAtual(), clienteId: '', curva: '', sit: '', q: '' }; }
const SIT_GRUPOS = [['Andamento', [['planejado', 'Planejado'], ['preparacao', 'Em preparação'], ['agendado', 'Agendado'], ['semresultado', 'Sem resultado (mês ou data já passou)']]],
  ['Resultado', [['apresentado', 'Apresentado'], ['email', 'Enviado por e-mail'], ['mast', 'Não realizado · Mast'], ['operadora', 'Não realizado · operadora'], ['opIncompleta', 'Justificativa pendente']]],
  ['Outros', [['revisar', 'Importado · revisar'], ['retirado', 'Retirado']]]];
const SIT_FILTRO = SIT_GRUPOS.flatMap(g => g[1]);
const selSitCom = v => `<option value="" ${!v ? 'selected' : ''}>Todas, exceto retiradas</option><option value="aberto" ${v === 'aberto' ? 'selected' : ''}>Todas em aberto</option>${SIT_GRUPOS.map(([g, L]) => `<optgroup label="${g}">${L.map(([k, t]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${t}</option>`).join('')}</optgroup>`).join('')}`;
const LEGENDA_SIT_COM = [['Planejado', 'st-planejado', 'Compromisso do planejamento, sem data confirmada.'], ['Em preparação', 'st-planejado', 'Algum item da preparação já foi concluído.'], ['Agendado', 'st-agendada', 'Data confirmada com o cliente.'], ['Sem resultado', 'st-pendente', 'O mês ou a data passou e nada foi registrado.'], ['Apresentado', 'st-realizada', 'Reunião realizada. Conta como entrega e tem CSAT.'], ['Enviado por e-mail', 'st-realizada', 'Material enviado. Conta como entrega; sem CSAT.'], ['Não realizado · Mast', 'st-cancelada', 'Falha de processo ou agenda da Mast. Continua no cálculo.'], ['Não realizado · operadora', 'st-cancelada', 'Falha da operadora justificada. Sai do cumprimento Mast e entra no impacto.'], ['Justificativa pendente', 'st-pendente', 'Falha da operadora sem justificativa completa. Continua no cálculo.'], ['Importado · revisar', 'st-pendente', 'Marca do cronograma antigo sem significado definido.'], ['Retirado', 'st-cancelada nodot', 'Retirado do planejamento; fora dos indicadores.']];
const cliOpts = (filtro) => DB.clientes.filter(filtro || (() => true)).slice().sort((a, b) => a.nome.localeCompare(b.nome)).map(c => [c.id, c.nome]);
const opsDoComite = cm => [...new Set((cm.contratoIds || []).map(k => contr(k)?.operadoraId).filter(Boolean))];
const opsTxt = ids => ids.map(o => oper(o)?.nome || '?').join(', ') || '—';
function anosComites() { const s = new Set([anoAtual(), anoAtual() + 1, ...DB.comites.map(c => c.ano)]); return [...s].sort(); }

PAGINAS.comites = () => {
  if (!ui.com) ui.com = comPadrao();
  const t = ui.com.tab, g = pode('com_gerenciar');
  const tabs = [['carteira', 'Carteira'], ['lista', 'Comitês (detalhamento)'], ['plan', 'Planejamento anual']];
  if (pode('com_importar')) tabs.push(['importar', 'Importar cronograma']);
  if (pode('csat_detalhe')) tabs.push(['avaliacoes', 'Avaliações (CSAT)']);
  if (!tabs.some(x => x[0] === t)) ui.com.tab = 'carteira';
  const corpo = ui.com.tab === 'carteira' ? telaCarteiraCom() : ui.com.tab === 'plan' ? telaPlanejamento() : ui.com.tab === 'importar' ? telaCronograma() : ui.com.tab === 'avaliacoes' ? telaCsatComites() : telaListaComites();
  return `<div class="ah-head"><div><h1 class="pg-t">Comitês de Saúde</h1><p class="ah-sub">Planejamento, preparação, entrega e encaminhamentos. Não recebe bases clínicas ou assistenciais detalhadas.</p></div>
    <div class="actions">${g ? `<button class="btn btn-p" data-a="cm-novo">${IC.mais}Novo comitê</button>` : ''}</div></div>
    <div class="tabs" role="tablist">${tabs.map(([k, x]) => `<button role="tab" aria-selected="${ui.com.tab === k}" class="${ui.com.tab === k ? 'on' : ''}" data-a="cm-tab" data-v="${k}">${x}</button>`).join('')}</div>${corpo}`;
};
function filtrarListaCom() {
  const f = ui.com, q = norm(f.q);
  return DB.comites.filter(cm => {
    if (cm.ano !== +f.ano) return false; if (f.clienteId && cm.clienteId !== f.clienteId) return false; if (f.curva && cm.classificacao !== f.curva) return false; if (f.produto && !prodsDoComite(cm).includes(f.produto === 'sem' ? '' : f.produto)) return false;
    if (!f.sit && cm.retirado) return false;
    if (f.sit) { const k = situacaoCom(cm).k; if (f.sit === 'aberto' ? !(ANDAMENTO_COM[k] || k === 'semresultado') : k !== f.sit) return false; }
    if (q && !norm(cli(cm.clienteId)?.nome + ' ' + cm.id).includes(q)) return false;
    return true;
  }).sort((a, b) => (a.mesRef + cli(a.clienteId).nome).localeCompare(b.mesRef + cli(b.clienteId).nome));
}
function telaListaComites() {
  const f = ui.com, L = filtrarListaCom(), k = calcComites({ mesDe: f.ano + '-01', mesAte: f.ano + '-12', clienteId: f.clienteId, curva: f.curva, produto: f.produto || '' });
  const meses = [...new Set(L.map(c => c.mesRef))];
  return `<section class="qbar panel" style="padding:12px 16px;display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">
      <div class="fld" style="width:110px"><label for="cmf_ano">Ano</label><select class="inp" id="cmf_ano" data-cm="ano">${opts(anosComites().map(a => [a, a]), f.ano, null)}</select></div>
      <div class="fld" style="width:240px"><label for="cmf_cli">Cliente</label><select class="inp" id="cmf_cli" data-cm="clienteId">${opts(cliOpts(c => c.modulos?.comites || DB.comites.some(x => x.clienteId === c.id)), f.clienteId, 'Todos')}</select></div>
      <div class="fld" style="width:130px"><label for="cmf_curva">Curva</label><select class="inp" id="cmf_curva" data-cm="curva">${opts(CURVAS, f.curva, 'Todas')}</select></div>
      <div class="fld" style="width:160px"><label for="cmf_prod">Produto</label><select class="inp" id="cmf_prod" data-cm="produto">${opts([['saude', 'Saúde'], ['odonto', 'Odonto'], ['sem', 'Produto a classificar']], f.produto || '', 'Todos')}</select></div>
      <div class="fld" style="width:260px"><label for="cmf_sit">Situação</label><select class="inp" id="cmf_sit" data-cm="sit">${selSitCom(f.sit)}</select></div>
      <div class="fld" style="flex:1;min-width:160px"><label for="cmf_q">Buscar</label><input type="search" class="inp" id="cmf_q" data-cm="q" value="${esc(f.q)}" placeholder="Cliente ou número"></div>
      <button class="btn btn-g" data-a="cm-limpar">Limpar</button></section>
    <div class="sum-cards" style="margin-top:14px">
      ${[['Previstos no ano', k.previstos, 'compromissos do planejamento'], ['Entregues', k.entregues, `${k.ap.length} apresentação · ${k.em.length} e-mail`], ['Em aberto', k.abertos.length, `${k.abertosVencidos.length} com mês encerrado`], ['Falha Mast', k.mast.length, 'permanece no denominador'], ['Impedidos pela operadora', k.excl.length, k.opInc.length ? `${k.opInc.length} com justificativa incompleta` : 'justificados'], ['Cumprimento Mast', k.cumprimento == null ? SEM_BASE : fmtPctV(k.cumprimento), k.parcial ? 'resultado parcial (ano em andamento)' : 'ano encerrado']]
        .map(([l, v, s]) => `<div class="sc sc-static"><span class="sc-l">${l}</span><span class="sc-n">${v}</span><span class="sc-s">${s}</span></div>`).join('')}
    </div>
    ${L.length ? `<section class="panel" style="margin-top:14px"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Comitê</th><th>Cliente</th><th>Curva</th><th>Produtos · operadoras</th><th>Situação</th><th>Data / previsão</th><th class="num">Preparação</th><th class="num">Encaminhamentos abertos</th></tr></thead><tbody>
      ${meses.map(m => `<tr class="grp"><td colspan="8">${fmtMesLongo(m)} <span class="muted small">· ${L.filter(c => c.mesRef === m).length}</span></td></tr>` + L.filter(c => c.mesRef === m).map(cm => { const enc = cm.encaminhamentos.filter(e => e.status !== 'concluido'); const venc = enc.filter(e => e.prazo && e.prazo < hojeSP());
        return `<tr class="click" data-a="cm-abrir" data-id="${cm.id}"><td class="nowrap"><a href="#comite-${cm.id}">${cm.id}</a>${cm.origem === 'importacao' ? '<div class="l2">importado</div>' : cm.origem === 'historico' ? '<div class="l2">histórico</div>' : ''}</td><td><b>${esc(cli(cm.clienteId)?.nome)}</b></td><td>${badgeCurva(cm.classificacao)}</td><td>${prodsDoComite(cm).map(p => badgeProd({ produto: p })).join(' ')}<div class="l2">${esc(opsTxt(opsDoComite(cm)))}</div></td><td>${badgeCom(cm)}</td><td class="nowrap">${quandoCom(cm)}</td>
        <td class="num">${CHECK_COM.filter(([k]) => cm.checklist[k]?.ok).length}/4</td><td class="num">${enc.length}${venc.length ? ` <span class="badge st-pendente">${venc.length} vencido${venc.length > 1 ? 's' : ''}</span>` : ''}</td></tr>`; }).join('')
      ).join('')}</tbody></table></div></section>` : `<div class="panel empty" style="margin-top:14px"><b>Nenhum comitê para estes filtros.</b>${+f.ano >= REGRA_COMITE.inicio ? 'Gere a proposta anual na aba Planejamento anual.' : ''}</div>`}
    <details class="leg-sit"><summary>O que significa cada situação</summary><dl>${LEGENDA_SIT_COM.map(([t, c, d]) => `<div><dt><span class="badge ${c}">${t}</span></dt><dd>${d}</dd></div>`).join('')}</dl></details>
    <p class="rule-note">Cumprimento Mast = entregues (apresentação ou e-mail) ÷ (previstos − impedidos por falha justificada da operadora). Compromissos de meses ainda em andamento não são tratados como atrasados.</p>`;
}
/* ----- Planejamento ----- */
function telaPlanejamento() {
  const anos = [REGRA_COMITE.inicio, REGRA_COMITE.inicio + 1, REGRA_COMITE.inicio + 2].filter(a => a >= anoAtual());
  if (!ui.comPlanoAno || !anos.includes(ui.comPlanoAno)) ui.comPlanoAno = anos[0];
  const ano = ui.comPlanoAno, P = ui.comProp && ui.comProp.ano === ano ? ui.comProp.linhas : null, adm = ehAdm();
  const regras = `<table class="tbl" style="max-width:520px"><thead><tr><th>Curva</th><th class="num">Comitês por ano</th><th>Intervalo sugerido</th></tr></thead><tbody>${CURVAS.slice().reverse().map(c => `<tr><td>${badgeCurva(c)}</td><td class="num">${REGRA_COMITE[c].n}</td><td>${REGRA_COMITE[c].intervalo} meses</td></tr>`).join('')}</tbody></table>`;
  return `<div class="panel"><div class="sec" style="border-top:0"><div class="sec-h"><h2>Regras de planejamento (a partir de ${REGRA_COMITE.inicio})</h2></div>
    <div style="display:flex;gap:24px;flex-wrap:wrap;align-items:flex-start">${regras}<ul class="hint" style="max-width:560px;margin:0;padding-left:18px;line-height:1.6">
      <li>Um comitê fica 5 meses antes da renovação do <b>contrato de referência</b> escolhido no cadastro do cliente; os demais seguem o intervalo da curva, dentro do ano.</li>
      <li>Cliente com várias operadoras tem um planejamento único: cada comitê contempla todos os contratos e conta uma vez.</li>
      <li>2026 e anos anteriores não recebem estas regras; os registros históricos são preservados.</li>
      <li>Nada é gravado sem revisão. Inclusões e inativações no meio do ano aparecem desmarcadas para validação do ADM; não há proporcionalidade automática.</li></ul></div></div>
    <div class="sec"><div class="frow" style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap">
      <div class="fld" style="width:120px"><label for="cp_ano">Ano</label><select class="inp" id="cp_ano" data-cmp="ano">${opts(anos.map(a => [a, a]), ano, null)}</select></div>
      <button class="btn btn-p" data-a="cm-proposta">${P ? 'Gerar novamente' : 'Gerar proposta'}</button>
      ${P ? `<span class="hint">${P.reduce((s, l) => s + l.itens.filter(i => i.sel).length, 0)} comitês selecionados para gravação</span>` : ''}</div></div>
    ${P ? `<div class="sec">${P.length ? P.map(l => linhaProposta(l, ano)).join('') : '<div class="empty">Nenhum cliente com acompanhamento de Comitês ativo.</div>'}</div>
      <div class="form-foot">${adm ? '' : '<span class="hint" style="margin-right:auto">A gravação do planejamento é validada pelo perfil ADM.</span>'}<button class="btn" data-a="cm-prop-desc">Descartar proposta</button><button class="btn btn-p" data-a="cm-prop-gravar" ${adm ? '' : 'disabled'}>Gravar planejamento revisado</button></div>` : ''}</div>`;
}
function linhaProposta(l, ano) {
  const c = cli(l.clienteId), i0 = ui.comProp.linhas.indexOf(l);
  const cab = `<div class="prop-h"><b>${esc(c.nome)}</b> ${badgeCurva(l.curva)} <span class="muted small">· ${contratosCli(c.id).length} contrato(s): ${esc(contratosCli(c.id).map(k => oper(k.operadoraId)?.nome).join(', ') || '—')}</span>${l.existentes ? ` <span class="tag">${l.existentes} já gravado(s) em ${ano}</span>` : ''}</div>`;
  if (l.revisar) return `<div class="prop">${cab}<div class="alert alert-warn" style="margin-top:6px">Revisão necessária: ${esc(l.revisar)} Nenhum comitê foi proposto.</div></div>`;
  return `<div class="prop">${cab}<p class="hint" style="margin:4px 0 8px">Contrato de referência: ${esc(nomeContrato(contr(l.contratoRefId)))} · renovação ${fmtData(l.renovacao)} · âncora ${fmtMesLongo(l.ancora).toLowerCase()} · meta ${l.regra.n}/ano a cada ${l.regra.intervalo} meses${l.parcial ? ' · <b>inclusão/inativação no ano: validar</b>' : ''}</p>
    <div class="prop-itens">${l.itens.map((it, j) => `<label class="prop-it ${it.sel ? 'on' : ''} ${it.existe ? 'dis' : ''}"><input type="checkbox" data-pi="${i0}:${j}" ${it.sel ? 'checked' : ''} ${it.existe ? 'disabled' : ''}>
      <select class="inp inp-sm" data-pm="${i0}:${j}" aria-label="Mês do comitê ${j + 1}" ${it.existe ? 'disabled' : ''}>${opts(Array.from({ length: 12 }, (_, m) => [`${ano}-${pad(m + 1, 2)}`, fmtMesLongo(`${ano}-${pad(m + 1, 2)}`)]), it.mes, null)}</select>
      ${it.avisos.length ? `<span class="small" style="color:var(--warn)">${it.avisos.map(esc).join(' · ')}</span>` : ''}</label>`).join('')}</div></div>`;
}
/* ----- Detalhe ----- */
PAGINAS.comite = r => {
  const cm = comite(r.id); if (!cm) return semAcesso('Comitê não encontrado.');
  const c = cli(cm.clienteId), g = pode('com_gerenciar'), rs = pode('com_resultado'), s = situacaoCom(cm);
  const kv = (t, v) => `<div><dt>${t}</dt><dd>${v || '<span class="muted">—</span>'}</dd></div>`;
  const ref = contr(cm.contratoRefId);
  const ent = cm.entregas.map(e => `<li><b>${e.tipo === 'apresentacao' ? 'Apresentação realizada' : 'Material enviado por e-mail'}</b> — ${e.data ? fmtData(e.data) : 'mês ' + fmtMes(e.mes || cm.mesRef) + ' (data histórica sem dia)'}${e.tipo === 'apresentacao' ? ` · ${e.participantes ?? '?'} participantes${e.participantesNomes ? ' (' + esc(e.participantesNomes) + ')' : ''}` : ` · destinatários: ${esc(e.destinatarios || '—')} · justificativa: ${esc(e.justificativa || '—')}`}<div class="l2">Registrado por ${esc(e.por || '—')}${e.em ? ' em ' + fmtDataHora(e.em) : ''}</div></li>`).join('');
  const f = cm.falha;
  const falha = f ? `<div class="alert ${f.resolvida ? 'alert-info' : f.tipo === 'operadora' && !falhaOpCompleta(f) ? 'alert-warn' : 'alert-err'}" style="margin-top:10px">${f.tipo === 'mast'
      ? `<b>Não realizado — falha Mast (${FALHA_MAST_CAT[f.categoria] || '—'})</b>. ${esc(f.detalhe)}`
      : `<b>Não realizado — operadora: ${esc(opsTxt(f.operadoraIds || []))}</b> · ${FALHA_OP_MOTIVO[f.motivo] || 'motivo não informado'}<br>Justificativa: ${esc(f.justificativa || '—')}<br>Solicitação em ${f.dataSolicitacao ? fmtData(f.dataSolicitacao) : '—'} · Tentativas: ${esc(f.tentativas || '—')}${falhaOpCompleta(f) ? '' : '<br><b>Justificativa incompleta: o comitê continua no denominador do cumprimento Mast.</b>'}`}
      <div class="l2">Registrado por ${esc(f.por)} em ${fmtDataHora(f.em)}${f.resolvida ? ` · <b>Impedimento resolvido em ${fmtData(f.resolvida.data)}</b> por ${esc(f.resolvida.por)}: ${esc(f.resolvida.obs)}. Exclusão retirada; o comitê voltou a contar no denominador.` : ''}</div></div>` : '';
  const mc = mediaComite(cm);
  return `<div class="crumb"><a class="btn btn-g btn-sm" href="#comites">${IC.voltar}Voltar para Comitês</a></div>
  <div class="ah-head"><div><h1 class="pg-t">${cm.id} · ${esc(c?.nome)}</h1><p class="ah-sub">${fmtMesLongo(cm.mesRef)} (mês de referência) · ${badgeCom(cm)} ${cm.origem === 'importacao' ? '<span class="tag">importado do cronograma</span>' : ''}${tagDemo(cm)}</p></div>
    <div class="actions">${g && !cm.retirado ? `<button class="btn" data-a="cm-ajustar">Ajustar mês/data</button><button class="btn" data-a="cm-editar">Editar dados</button>` : ''}${ehAdm() && !cm.retirado && !entregue(cm) ? '<button class="btn btn-d" data-a="cm-retirar">Retirar do planejamento</button>' : ''}</div></div>
  ${cm.revisao ? `<div class="alert alert-warn" style="margin-bottom:12px"><b>Registro importado a revisar:</b> ${esc(cm.revisao.motivo)} ${rs ? '<button class="linkbtn" data-a="cm-revisado">Marcar como revisado</button>' : ''}</div>` : ''}
  ${cm.retirado ? `<div class="alert alert-info" style="margin-bottom:12px">Retirado do planejamento em ${fmtDataHora(cm.retirado.em)} por ${esc(cm.retirado.por)}: ${esc(cm.retirado.motivo)}. Fora dos indicadores; histórico preservado.</div>` : ''}
  <div class="panel"><div class="sec" style="border-top:0"><div class="sec-h"><h2>Identificação</h2></div><dl class="kv">
    ${kv('Cliente', esc(c?.nome))}${kv('Unidades abrangidas', esc((cm.unidadeIds || []).map(u => uni(u)?.nome).join(', ')) || 'Todas / não especificado')}${kv('Ano e mês de referência', fmtMesLongo(cm.mesRef))}${kv('Classificação utilizada', badgeCurva(cm.classificacao))}
    ${kv('Produtos, operadoras e contratos contemplados', contempladosHtml(cm))}${kv('Contrato de referência', ref ? esc(nomeContrato(ref)) + (cm.renovacaoRef ? `<div class="l2">renovação usada no planejamento: ${fmtData(cm.renovacaoRef)}</div>` : '') : '')}${kv('Meta usada no planejamento', cm.metaAnual ? `${cm.metaAnual} por ano, a cada ${cm.intervalo} meses` : cm.ano < REGRA_COMITE.inicio ? 'Sem regra (anterior a 2027)' : '')}${kv('Objetivo', esc(cm.objetivo))}
    ${kv('Período dos dados analisados', cm.periodoDe ? `${fmtMes(cm.periodoDe)} a ${fmtMes(cm.periodoAte || cm.periodoDe)}` : '')}${kv('Responsável interno', esc(cm.responsavel))}${kv('Apresentadores', esc(cm.apresentadores))}${kv('Contatos do cliente', esc(cm.contatosCliente))}
    ${kv('Relacionamento', esc(cm.relacionamento))}${kv('Data e horário', cm.data ? fmtDataDia(cm.data) + (cm.inicio ? `, ${cm.inicio}${cm.fim ? '–' + cm.fim : ''}` : '') : 'A confirmar')}${kv('Modalidade', MODALIDADES[cm.modalidade] || '')}${kv('Endereço / link', esc([cm.endereco, cm.link].filter(Boolean).join(' · ')))}
    ${kv('Material', cm.material ? `<a href="${esc(cm.material)}" target="_blank" rel="noopener">Abrir link</a>` : '')}${kv('Observações', esc(cm.observacoes))}</dl></div>
  <div class="sec"><div class="sec-h"><h2>Andamento e preparação</h2>${g && !cm.retirado && !entregue(cm) ? `<div class="seg seg-sm" role="group" aria-label="Andamento">${Object.entries(ANDAMENTO_COM).map(([k, t]) => `<button data-a="cm-and" data-v="${k}" class="${cm.andamento === k ? 'on' : ''}" aria-pressed="${cm.andamento === k}">${t}</button>`).join('')}</div>` : `<span class="tag">${ANDAMENTO_COM[cm.andamento]}</span>`}</div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Item</th><th>Situação</th><th>Responsável</th><th>Data</th><th>Observação</th>${g ? '<th class="act"></th>' : ''}</tr></thead><tbody>
    ${CHECK_COM.map(([k, t]) => { const x = cm.checklist[k] || {}; return `<tr><td>${t}</td><td>${x.ok ? '<span class="badge st-realizada">Concluído</span>' : '<span class="badge st-cancelada nodot">Não concluído</span>'}</td><td>${esc(x.resp || '—')}</td><td>${x.data ? fmtData(x.data) : '—'}</td><td>${esc(x.obs || '')}</td>${g ? `<td class="act"><button class="btn btn-sm" data-a="cm-check" data-k="${k}">Atualizar</button></td>` : ''}</tr>`; }).join('')}
    </tbody></table></div></div>
  <div class="sec"><div class="sec-h"><h2>Resultado</h2><div class="actions">${rs && !cm.retirado ? `${!temApresentacao(cm) ? '<button class="btn btn-sm btn-p" data-a="cm-res" data-v="apresentacao">Registrar apresentação</button>' : ''}${!entregue(cm) ? '<button class="btn btn-sm" data-a="cm-res" data-v="email">Registrar envio por e-mail</button><button class="btn btn-sm" data-a="cm-res" data-v="falha">Registrar não realização</button>' : ''}${f && f.tipo === 'operadora' && !f.resolvida && !entregue(cm) ? '<button class="btn btn-sm" data-a="cm-res" data-v="resolver">Impedimento resolvido</button>' : ''}` : ''}</div></div>
    ${ent ? `<ul class="cm-ent">${ent}</ul>` : '<p class="muted">Nenhuma entrega registrada.</p>'}${falha}
    ${entregue(cm) && !temApresentacao(cm) ? '<p class="hint">Entrega por e-mail conta no cumprimento e fica fora do CSAT. Se houver apresentação depois, registre-a aqui: o mesmo comitê passa a ter CSAT aplicável, sem duplicar a entrega.</p>' : ''}</div>
  <div class="sec"><div class="sec-h"><h2>Encaminhamentos</h2>${g ? `<button class="btn btn-sm btn-p" data-a="cm-enc" data-id="">${IC.mais}Novo encaminhamento</button>` : ''}</div>${tabelaEnc(cm, g)}</div>
  <div class="sec"><div class="sec-h"><h2>Avaliação (CSAT do comitê)</h2></div>${!temApresentacao(cm) ? '<p class="muted">Não se aplica: o CSAT só é calculado para comitês apresentados.</p>'
    : mc ? `<p><b style="font-size:22px;color:var(--navy)">${fmtMedia(mc.media)}</b> <span class="muted">· ${mc.n} notas válidas (conteúdo e clareza) de ${mc.resp} respostas · meta ${fmtMedia(csatComiteMeta())}</span></p>` : '<p class="muted">Sem notas válidas vinculadas. A ausência de resposta não vira zero e não gera pendência.</p>'}
    ${cm.csatLegado ? `<p class="hint">Resultado antigo não comparável (preservado à parte): ${esc(cm.csatLegado)}</p>` : ''}</div>
  <div class="sec"><div class="sec-h"><h2>Histórico</h2></div><ul class="hist">${cm.hist.slice().reverse().map(h => `<li><b>${esc(h.tipo)}</b> — ${esc(h.texto)}<div class="l2">${fmtDataHora(h.em)} · ${esc(h.por)}</div></li>`).join('')}</ul></div></div>`;
};
function tabelaEnc(cm, g) {
  if (!cm.encaminhamentos.length) return '<p class="muted">Nenhum encaminhamento registrado.</p>';
  const h = hojeSP();
  return `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Descrição</th><th>Responsável</th><th>Área/empresa</th><th>Prazo</th><th>Status</th><th>Ação vinculada</th>${g ? '<th class="act"></th>' : ''}</tr></thead><tbody>
  ${cm.encaminhamentos.map(e => `<tr><td>${esc(e.descricao)}${e.atualizacoes.length ? `<div class="l2">Última atualização: ${esc(e.atualizacoes[e.atualizacoes.length - 1].texto)}</div>` : ''}</td><td>${esc(e.responsavel)}</td><td>${esc(e.area || '—')}</td>
    <td class="nowrap">${e.prazo ? fmtData(e.prazo) : '—'}${e.status !== 'concluido' && e.prazo && e.prazo < h ? ' <span class="badge st-pendente">Vencido</span>' : ''}</td><td>${ENC_STATUS[e.status]}${e.conclusao ? `<div class="l2">em ${fmtData(e.conclusao)}</div>` : ''}</td>
    <td>${e.acaoId ? (pode('acoes_acessar') ? `<a href="#acao-${e.acaoId}">${e.acaoId}</a>` : e.acaoId) : '—'}</td>${g ? `<td class="act"><button class="btn btn-sm" data-a="cm-enc" data-id="${e.id}">Atualizar</button></td>` : ''}</tr>`).join('')}</tbody></table></div>`;
}
/* ----- Modais ----- */
function modalEditarComite(cm) {
  const c = cli(cm.clienteId), us = DB.unidades.filter(u => u.clienteId === c.id), ks = contratosCli(c.id);
  const t = (k, l, o = {}) => fld('cm_' + k, l, `<input class="inp" id="cm_${k}" type="${o.type || 'text'}" value="${esc(cm[k] || '')}" maxlength="${o.max || 200}">`, { cls: o.cls || 'c6', hint: o.hint });
  modalForm(`Editar ${cm.id}`,
    `<div class="fld full"><span class="lbl">Unidades abrangidas</span><div class="radios">${us.map(u => `<label class="check"><input type="checkbox" data-cmu="${u.id}" ${(cm.unidadeIds || []).includes(u.id) ? 'checked' : ''}> ${esc(u.nome)}</label>`).join('') || '<span class="muted">Sem unidades</span>'}</div></div>
    <div class="fld full"><span class="lbl">Produtos, operadoras e contratos contemplados</span><div class="radios">${ks.slice().sort((a, b) => (a.produto || 'z').localeCompare(b.produto || 'z')).map(k => `<label class="check"><input type="checkbox" data-cmk="${k.id}" ${(cm.contratoIds || []).includes(k.id) ? 'checked' : ''}> ${esc(nomeContrato(k))}</label>`).join('') || '<span class="muted">Sem contratos cadastrados</span>'}</div></div>
    ${fld('cm_contratoRefId', 'Contrato de referência', `<select class="inp" id="cm_contratoRefId">${opts(ks.map(k => [k.id, nomeContrato(k)]), cm.contratoRefId)}</select>`, { cls: 'c6' })}
    ${fld('cm_classificacao', 'Classificação utilizada', `<select class="inp" id="cm_classificacao">${opts(CURVAS, cm.classificacao, '—')}</select>`, { cls: 'c6', hint: 'Mudanças ficam no histórico; não alteram resultados de outros comitês.' })}
    ${t('objetivo', 'Objetivo', { cls: 'full' })}
    ${fld('cm_periodoDe', 'Dados analisados: de', `<input class="inp" type="month" id="cm_periodoDe" value="${cm.periodoDe || ''}">`, { cls: 'c3' })}${fld('cm_periodoAte', 'até', `<input class="inp" type="month" id="cm_periodoAte" value="${cm.periodoAte || ''}">`, { cls: 'c3' })}
    ${t('responsavel', 'Responsável interno')}${t('apresentadores', 'Apresentadores', { cls: 'full' })}${t('contatosCliente', 'Contatos do cliente')}${t('relacionamento', 'Relacionamento')}
    ${fld('cm_data', 'Data (quando confirmada)', `<input class="inp" type="date" id="cm_data" value="${cm.data || ''}">`, { cls: 'c3' })}${fld('cm_inicio', 'Início', `<input class="inp" type="time" id="cm_inicio" value="${cm.inicio || ''}">`, { cls: 'c3' })}${fld('cm_fim', 'Fim', `<input class="inp" type="time" id="cm_fim" value="${cm.fim || ''}">`, { cls: 'c3' })}
    ${fld('cm_modalidade', 'Modalidade', `<select class="inp" id="cm_modalidade">${opts(Object.entries(MODALIDADES), cm.modalidade)}</select>`, { cls: 'c3' })}
    ${t('endereco', 'Endereço')}${t('link', 'Link da reunião')}${t('material', 'Link do material', { cls: 'full' })}
    ${fld('cm_observacoes', 'Observações', `<textarea class="inp" id="cm_observacoes" maxlength="600">${esc(cm.observacoes || '')}</textarea>`, { cls: 'full' })}`,
    () => {
      const d = {}; ['contratoRefId', 'classificacao', 'objetivo', 'periodoDe', 'periodoAte', 'responsavel', 'apresentadores', 'contatosCliente', 'relacionamento', 'data', 'inicio', 'fim', 'modalidade', 'endereco', 'link', 'material', 'observacoes'].forEach(k => d[k] = mv('cm_' + k));
      d.unidadeIds = $$('[data-cmu]:checked').map(x => x.dataset.cmu); d.contratoIds = $$('[data-cmk]:checked').map(x => x.dataset.cmk);
      const e = {}; if (cm.andamento === 'agendado' && !d.data) e.cm_data = 'Comitê agendado precisa de data.';
      if (d.periodoDe && d.periodoAte && d.periodoAte < d.periodoDe) e.cm_periodoAte = 'Final anterior ao início.';
      if (d.inicio && d.fim && d.fim <= d.inicio) e.cm_fim = 'Fim deve ser depois do início.';
      if (mostrarErros(e, $('#modalRoot'))) return false;
      const mud = Object.keys(d).filter(k => JSON.stringify(cm[k] ?? '') !== JSON.stringify(d[k] ?? ''));
      if (!mud.length) return true;
      if (mud.includes('classificacao')) histCom(cm, 'Classificação', `De ${cm.classificacao || '—'} para ${d.classificacao || '—'}.`);
      Object.assign(cm, d); histCom(cm, 'Edição', 'Campos alterados: ' + mud.join(', ') + '.'); toast('Comitê atualizado.'); return true;
    });
}
function modalAjustarMes(cm) {
  modalForm(`Ajustar mês/data de ${cm.id}`, `<p class="full muted">Mês atual de referência: <b>${fmtMesLongo(cm.mesRef)}</b>. O ajuste muda o mês usado no cumprimento e fica no histórico.</p>
    ${fld('aj_mes', 'Novo mês de referência', `<input class="inp" type="month" id="aj_mes" value="${cm.mesRef}">`, { req: 1, cls: 'c6' })}${fld('aj_data', 'Data (opcional)', `<input class="inp" type="date" id="aj_data" value="${cm.data || ''}">`, { cls: 'c6', hint: 'Compromisso apenas planejado não precisa de dia e horário.' })}
    ${fld('aj_just', 'Justificativa', `<textarea class="inp" id="aj_just" maxlength="400"></textarea>`, { req: 1, cls: 'full' })}`, () => {
    const m = mv('aj_mes'), d = mv('aj_data'), j = mv('aj_just'), e = {};
    if (!/^\d{4}-\d{2}$/.test(m)) e.aj_mes = 'Informe o mês.'; if (j.length < 10) e.aj_just = 'Justifique (mínimo de 10 caracteres).';
    if (d && m && d.slice(0, 7) !== m) e.aj_data = 'A data deve estar no mês de referência.';
    if (!e.aj_mes && m !== cm.mesRef && DB.comites.some(x => x !== cm && x.clienteId === cm.clienteId && x.mesRef === m && !x.retirado)) e.aj_mes = 'Já existe comitê deste cliente neste mês.';
    if (mostrarErros(e, $('#modalRoot'))) return false;
    histCom(cm, 'Ajuste de mês/data', `Mês: ${fmtMes(cm.mesRef)} → ${fmtMes(m)}; data: ${cm.data ? fmtData(cm.data) : '—'} → ${d ? fmtData(d) : '—'}. Justificativa: ${j}`);
    cm.mesRef = m; cm.ano = +m.slice(0, 4); cm.data = d; toast('Mês/data ajustados.'); return true;
  });
}
function modalCheck(cm, k) {
  const x = cm.checklist[k] || {}; const t = CHECK_COM.find(c => c[0] === k)[1];
  modalForm(t, `<div class="full"><label class="check"><input type="checkbox" id="ck_ok" ${x.ok ? 'checked' : ''}> Concluído</label></div>
    ${fld('ck_resp', 'Responsável', `<input class="inp" id="ck_resp" value="${esc(x.resp || '')}" maxlength="80">`, { cls: 'c6' })}${fld('ck_data', 'Data', `<input class="inp" type="date" id="ck_data" value="${x.data || ''}">`, { cls: 'c6' })}
    ${fld('ck_obs', 'Observação', `<input class="inp" id="ck_obs" value="${esc(x.obs || '')}" maxlength="200">`, { cls: 'full' })}`, () => {
    const n = { ok: $('#ck_ok').checked, resp: mv('ck_resp'), data: mv('ck_data'), obs: mv('ck_obs') };
    cm.checklist[k] = n; histCom(cm, 'Preparação', `${t}: ${n.ok ? 'concluído' : 'não concluído'}${n.resp ? ' · ' + n.resp : ''}${n.data ? ' · ' + fmtData(n.data) : ''}${n.obs ? ' · ' + n.obs : ''}`);
    if (n.ok && cm.andamento === 'planejado') { cm.andamento = 'preparacao'; histCom(cm, 'Andamento', 'Planejado → Em preparação (item de preparação concluído).'); }
    toast('Preparação atualizada.'); return true;
  });
}
function modalResultado(cm, tipo) {
  const h = hojeSP();
  if (tipo === 'apresentacao') return modalForm(`Registrar apresentação · ${cm.id}`, `${entregue(cm) ? '<div class="full alert alert-info">Este comitê já foi entregue por e-mail. A apresentação fica registrada no mesmo comitê e não duplica a entrega; o CSAT passa a ser aplicável.</div>' : ''}
    ${fld('rs_data', 'Data efetiva', `<input class="inp" type="date" id="rs_data" max="${h}" value="${cm.data && cm.data <= h ? cm.data : ''}">`, { req: 1, cls: 'c6' })}${fld('rs_part', 'Participantes (quantidade)', `<input class="inp num" id="rs_part" inputmode="numeric">`, { req: 1, cls: 'c6' })}
    ${fld('rs_nomes', 'Participantes (nomes ou áreas)', `<input class="inp" id="rs_nomes" maxlength="300">`, { cls: 'full' })}`, () => {
    const d = mv('rs_data'), p = mv('rs_part'), e = {}; if (!d) e.rs_data = 'Informe a data.'; else if (d > h) e.rs_data = 'Data futura.'; if (!/^\d+$/.test(p) || +p < 1) e.rs_part = 'Informe um número inteiro.';
    if (mostrarErros(e, $('#modalRoot'))) return false;
    cm.entregas.push({ tipo: 'apresentacao', data: d, participantes: +p, participantesNomes: mv('rs_nomes'), em: new Date().toISOString(), por: usr().nome });
    if (cm.falha && !cm.falha.resolvida) { cm.falha.resolvida = { data: d, obs: 'Comitê apresentado após registro de não realização.', em: new Date().toISOString(), por: usr().nome }; }
    histCom(cm, 'Resultado', `Apresentação em ${fmtData(d)} com ${p} participantes.${cm.entregas.length > 1 ? ' Entrega anterior por e-mail mantida; a entrega conta uma vez.' : ''}`); toast('Apresentação registrada.'); return true;
  });
  if (tipo === 'email') return modalForm(`Registrar envio por e-mail · ${cm.id}`, `<p class="full hint">Conta como entrega para o indicador, sem CSAT. A ausência do cliente, sozinha, não conclui a entrega: registre o envio efetivo do material.</p>
    ${fld('rs_data', 'Data do envio', `<input class="inp" type="date" id="rs_data" max="${h}">`, { req: 1, cls: 'c6' })}${fld('rs_dest', 'Destinatários', `<input class="inp" id="rs_dest" maxlength="300">`, { req: 1, cls: 'c6' })}
    ${fld('rs_just', 'Justificativa da ausência de apresentação', `<textarea class="inp" id="rs_just" maxlength="400"></textarea>`, { req: 1, cls: 'full' })}
    <div class="full"><label class="check"><input type="checkbox" id="rs_env"> Confirmo que o material foi efetivamente enviado</label><div class="err-msg" id="err_rs_env"></div></div>`, () => {
    const d = mv('rs_data'), e = {}; if (!d) e.rs_data = 'Informe a data.'; else if (d > h) e.rs_data = 'Data futura.'; if (!mv('rs_dest')) e.rs_dest = 'Informe os destinatários.'; if (mv('rs_just').length < 10) e.rs_just = 'Justifique (mínimo de 10 caracteres).'; if (!$('#rs_env').checked) e.rs_env = 'Sem o envio efetivo não há entrega.';
    if (mostrarErros(e, $('#modalRoot'))) return false;
    cm.entregas.push({ tipo: 'email', data: d, destinatarios: mv('rs_dest'), justificativa: mv('rs_just'), enviado: true, em: new Date().toISOString(), por: usr().nome });
    histCom(cm, 'Resultado', `Material enviado por e-mail em ${fmtData(d)} para ${mv('rs_dest')}. Justificativa: ${mv('rs_just')}`); toast('Envio registrado.'); return true;
  });
  if (tipo === 'resolver') return modalForm(`Impedimento da operadora resolvido · ${cm.id}`, `<p class="full hint">A exclusão do denominador deixa de valer e o comitê volta a ser um compromisso em aberto. O registro anterior fica no histórico.</p>
    ${fld('rv_data', 'Data da resolução', `<input class="inp" type="date" id="rv_data" max="${h}" value="${h}">`, { req: 1, cls: 'c6' })}${fld('rv_obs', 'Observação', `<textarea class="inp" id="rv_obs" maxlength="300"></textarea>`, { req: 1, cls: 'full' })}`, () => {
    const e = {}; if (!mv('rv_data')) e.rv_data = 'Informe a data.'; if (mv('rv_obs').length < 5) e.rv_obs = 'Descreva a resolução.'; if (mostrarErros(e, $('#modalRoot'))) return false;
    cm.falha.resolvida = { data: mv('rv_data'), obs: mv('rv_obs'), em: new Date().toISOString(), por: usr().nome };
    histCom(cm, 'Impedimento resolvido', `${fmtData(mv('rv_data'))}: ${mv('rv_obs')}. Exclusão retirada e resultado recalculado.`); toast('Impedimento resolvido; o comitê voltou ao cálculo.'); return true;
  });
  // Não realização
  const f = cm.falha && !cm.falha.resolvida ? cm.falha : { tipo: '', operadoraIds: [] }, ops = opsDoComite(cm).length ? opsDoComite(cm) : DB.operadoras.map(o => o.id);
  modalForm(`Registrar não realização · ${cm.id}`, `<div class="fld full"><span class="lbl">Responsável pela não realização <span class="req">*</span></span><div class="radios" id="nr_tipo">${[['mast', 'Falha Mast'], ['operadora', 'Falha da operadora']].map(([v, t]) => `<label><input type="radio" name="nr_tipo" value="${v}" ${f.tipo === v ? 'checked' : ''}> ${t}</label>`).join('')}</div><div class="err-msg" id="err_nr_tipo"></div></div>
    <div class="full" id="nrMast" ${f.tipo === 'mast' ? '' : 'hidden'}><div class="grid">${fld('nr_cat', 'Processo ou agenda', `<select class="inp" id="nr_cat">${opts(Object.entries(FALHA_MAST_CAT), f.categoria)}</select>`, { req: 1, cls: 'c6' })}${fld('nr_det', 'Detalhamento', `<textarea class="inp" id="nr_det" maxlength="400">${esc(f.detalhe || '')}</textarea>`, { req: 1, cls: 'full' })}<p class="full hint">Falha Mast permanece no denominador do cumprimento.</p></div></div>
    <div class="full" id="nrOp" ${f.tipo === 'operadora' ? '' : 'hidden'}><div class="grid"><div class="fld full"><span class="lbl">Operadora(s) <span class="req">*</span></span><div class="radios">${ops.map(o => `<label class="check"><input type="checkbox" data-nro="${o}" ${(f.operadoraIds || []).includes(o) ? 'checked' : ''}> ${esc(oper(o)?.nome)}</label>`).join('')}</div></div>
      ${fld('nr_mot', 'Motivo', `<select class="inp" id="nr_mot">${opts(Object.entries(FALHA_OP_MOTIVO), f.motivo)}</select>`, { req: 1, cls: 'c6' })}${fld('nr_sol', 'Data da solicitação à operadora', `<input class="inp" type="date" id="nr_sol" value="${f.dataSolicitacao || ''}">`, { req: 1, cls: 'c6' })}
      ${fld('nr_just', 'Justificativa', `<textarea class="inp" id="nr_just" maxlength="500">${esc(f.justificativa || '')}</textarea>`, { req: 1, cls: 'full' })}${fld('nr_tent', 'Tentativas de resolução', `<textarea class="inp" id="nr_tent" maxlength="500">${esc(f.tentativas || '')}</textarea>`, { req: 1, cls: 'full' })}
      <p class="full hint">Só sai do denominador do cumprimento Mast com todos os campos completos. Sem justificativa completa, o registro é salvo, mas o comitê continua no cálculo.</p></div></div>`, () => {
    const tipo = $('input[name=nr_tipo]:checked')?.value, e = {};
    if (!tipo) e.nr_tipo = 'Escolha o responsável.';
    if (tipo === 'mast') { if (!mv('nr_cat')) e.nr_cat = 'Selecione.'; if (mv('nr_det').length < 10) e.nr_det = 'Detalhe (mínimo de 10 caracteres).'; }
    if (mostrarErros(e, $('#modalRoot'))) return false;
    const antes = cm.falha ? JSON.stringify(cm.falha) : '';
    cm.falha = tipo === 'mast' ? { tipo, categoria: mv('nr_cat'), detalhe: mv('nr_det'), em: new Date().toISOString(), por: usr().nome, resolvida: null }
      : { tipo, operadoraIds: $$('[data-nro]:checked').map(x => x.dataset.nro), motivo: mv('nr_mot'), dataSolicitacao: mv('nr_sol'), justificativa: mv('nr_just'), tentativas: mv('nr_tent'), em: new Date().toISOString(), por: usr().nome, resolvida: null };
    histCom(cm, 'Não realização', (tipo === 'mast' ? `Falha Mast (${FALHA_MAST_CAT[cm.falha.categoria]}): ${cm.falha.detalhe}` : `Falha da operadora ${opsTxt(cm.falha.operadoraIds)} — ${FALHA_OP_MOTIVO[cm.falha.motivo] || 'motivo não informado'}. ${falhaOpCompleta(cm.falha) ? 'Justificativa completa: excluído do denominador.' : 'Justificativa incompleta: permanece no denominador.'}`) + (antes ? ' (substitui registro anterior, mantido no histórico)' : ''));
    toast(tipo === 'operadora' && !falhaOpCompleta(cm.falha) ? 'Registrado. Justificativa incompleta: o comitê continua no cálculo.' : 'Não realização registrada.', tipo === 'operadora' && !falhaOpCompleta(cm.falha) ? 'warn' : ''); return true;
  });
}
function modalEnc(cm, id) {
  const n = !id, e0 = n ? { descricao: '', responsavel: '', area: '', prazo: '', status: 'pendente', acaoId: '', conclusao: '', atualizacoes: [] } : cm.encaminhamentos.find(x => x.id === id);
  const acs = DB.acoes.filter(a => a.clienteId === cm.clienteId).sort((a, b) => b.data.localeCompare(a.data));
  modalForm(n ? 'Novo encaminhamento' : 'Atualizar encaminhamento',
    fld('en_desc', 'Descrição', `<textarea class="inp" id="en_desc" maxlength="400">${esc(e0.descricao)}</textarea>`, { req: 1, cls: 'full' }) +
    fld('en_resp', 'Responsável', `<input class="inp" id="en_resp" value="${esc(e0.responsavel)}" maxlength="80">`, { req: 1, cls: 'c6', hint: 'Pode ser externo; não precisa de login.' }) + fld('en_area', 'Área/empresa responsável', `<input class="inp" id="en_area" value="${esc(e0.area)}" maxlength="80">`, { cls: 'c6' }) +
    fld('en_prazo', 'Prazo', `<input class="inp" type="date" id="en_prazo" value="${e0.prazo}">`, { req: 1, cls: 'c3' }) + fld('en_status', 'Status', `<select class="inp" id="en_status">${opts(Object.entries(ENC_STATUS), e0.status, null)}</select>`, { cls: 'c3' }) +
    fld('en_concl', 'Data de conclusão', `<input class="inp" type="date" id="en_concl" value="${e0.conclusao || ''}">`, { cls: 'c6', hint: 'Obrigatória quando Concluído.' }) +
    fld('en_acao', 'Ação de saúde vinculada (opcional)', `<select class="inp" id="en_acao">${opts(acs.map(a => [a.id, `${a.id} · ${fmtData(a.data)} · ${tipoA(a.tipoAcaoId)?.nome || ''} (${STATUS[a.status]})`]), e0.acaoId, 'Nenhuma')}</select>`, { cls: 'full' }) +
    fld('en_upd', n ? 'Observação inicial' : 'Nova atualização', `<input class="inp" id="en_upd" maxlength="300">`, { cls: 'full' }),
    () => {
      const d = { descricao: mv('en_desc'), responsavel: mv('en_resp'), area: mv('en_area'), prazo: mv('en_prazo'), status: mv('en_status'), conclusao: mv('en_concl'), acaoId: mv('en_acao') }, e = {};
      if (d.descricao.length < 5) e.en_desc = 'Descreva o encaminhamento.'; if (!d.responsavel) e.en_resp = 'Informe o responsável.'; if (!d.prazo) e.en_prazo = 'Informe o prazo.';
      if (d.status === 'concluido' && !d.conclusao) e.en_concl = 'Informe a data de conclusão.'; if (d.status !== 'concluido') d.conclusao = '';
      if (mostrarErros(e, $('#modalRoot'))) return false;
      const upd = mv('en_upd');
      if (n) { const x = { id: 'EN-' + Date.now().toString(36), ...d, atualizacoes: [] }; if (upd) x.atualizacoes.push({ em: new Date().toISOString(), por: usr().nome, texto: upd }); cm.encaminhamentos.push(x); histCom(cm, 'Encaminhamento', `Incluído: ${d.descricao} (${d.responsavel}, prazo ${fmtData(d.prazo)}).`); }
      else { const mud = Object.keys(d).filter(k => (e0[k] || '') !== (d[k] || '')); Object.assign(e0, d); if (upd) e0.atualizacoes.push({ em: new Date().toISOString(), por: usr().nome, texto: upd }); histCom(cm, 'Encaminhamento', `${e0.descricao}: ${mud.length ? 'alterado ' + mud.join(', ') : 'atualização registrada'}${upd ? ' — ' + upd : ''}.`); }
      toast('Encaminhamento salvo.'); return true;
    });
}
function modalNovoComite() {
  modalForm('Novo comitê', fld('nc_cli', 'Cliente', `<select class="inp" id="nc_cli">${opts(cliOpts(c => cliAtivo(c)), '')}</select>`, { req: 1, cls: 'c6' }) + fld('nc_mes', 'Mês de referência', `<input class="inp" type="month" id="nc_mes">`, { req: 1, cls: 'c6' }) +
    fld('nc_just', 'Motivo da inclusão fora da proposta', `<input class="inp" id="nc_just" maxlength="200">`, { req: 1, cls: 'full', hint: 'Dia e horário podem ser informados depois.' }), () => {
    const c = mv('nc_cli'), m = mv('nc_mes'), e = {};
    if (!c) e.nc_cli = 'Selecione o cliente.'; if (!m) e.nc_mes = 'Informe o mês.'; if (mv('nc_just').length < 5) e.nc_just = 'Informe o motivo.';
    if (c && m && DB.comites.some(x => x.clienteId === c && x.mesRef === m && !x.retirado)) e.nc_mes = 'Já existe comitê deste cliente neste mês.';
    if (mostrarErros(e, $('#modalRoot'))) return false;
    const cm = novoComiteBase({ clienteId: c, mesRef: m, origem: 'manual' }); histCom(cm, 'Cadastro', 'Incluído manualmente: ' + mv('nc_just')); DB.comites.push(cm);
    setTimeout(() => ir('comite-' + cm.id)); toast('Comitê incluído.'); return true;
  });
}
const cmAtual = () => comite(rotaAtual().id);
Object.assign(acoesClique, {
  'cm-tab': el => { ui.com.tab = el.dataset.v; render(); },
  'cm-limpar': () => { ui.com = { ...comPadrao(), tab: ui.com.tab }; render(); },
  'cm-abrir': (el, ev) => { if (ev.target.closest('a')) return; ir('comite-' + el.dataset.id); },
  'cm-novo': () => modalNovoComite(),
  'cm-editar': () => modalEditarComite(cmAtual()),
  'cm-ajustar': () => modalAjustarMes(cmAtual()),
  'cm-check': el => modalCheck(cmAtual(), el.dataset.k),
  'cm-res': el => modalResultado(cmAtual(), el.dataset.v),
  'cm-enc': el => modalEnc(cmAtual(), el.dataset.id),
  'cm-and': el => { const cm = cmAtual(), v = el.dataset.v; if (v === cm.andamento) return; if (v === 'agendado' && !cm.data) { toast('Para agendar, informe a data em “Editar dados”.', 'warn'); return modalEditarComite(cm); } histCom(cm, 'Andamento', `${ANDAMENTO_COM[cm.andamento]} → ${ANDAMENTO_COM[v]}.`); cm.andamento = v; salvar(); render(); },
  'cm-retirar': () => { const cm = cmAtual(); modalMotivo('Retirar do planejamento', 'Motivo (ex.: inativação do cliente validada pelo ADM)', 'Retirar', m => { cm.retirado = { motivo: m, em: new Date().toISOString(), por: usr().nome }; histCom(cm, 'Retirado', m); salvar(); fecharModal(); render(); toast('Comitê retirado do planejamento.'); }); },
  'cm-revisado': () => { const cm = cmAtual(); modalMotivo('Registro revisado', 'Conclusão da revisão', 'Confirmar', m => { histCom(cm, 'Revisão', `${cm.revisao.motivo} → ${m}`); cm.revisao = null; salvar(); fecharModal(); render(); }); },
  'cm-proposta': () => { const L = propostaAnual(ui.comPlanoAno); L.forEach(l => (l.itens || []).forEach(i => i.mesOrig = i.mes)); ui.comProp = { ano: ui.comPlanoAno, linhas: L }; render(); },
  'cm-prop-desc': () => { ui.comProp = null; render(); },
  'cm-prop-gravar': () => { if (!ehAdm()) return; const n = gravarProposta(ui.comProp.ano, ui.comProp.linhas); salvar(); ui.comProp = null; ui.com.ano = ui.comPlanoAno; ui.com.tab = 'lista'; toast(n ? `${n} comitês gravados no planejamento ${ui.comPlanoAno}.` : 'Nenhum comitê novo: o planejamento já existia.'); render(); },
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.dataset.cm && ui.com) { ui.com[t.dataset.cm] = t.dataset.cm === 'ano' ? +t.value : t.value; const id = t.id; render(); $('#' + id)?.focus(); }
  if (t.dataset.cmp === 'ano') { ui.comPlanoAno = +t.value; render(); }
  if (t.dataset.pi && ui.comProp) { const [a, b] = t.dataset.pi.split(':').map(Number); ui.comProp.linhas[a].itens[b].sel = t.checked; const y = scrollY; render(); scrollTo(0, y); }
  if (t.dataset.pm && ui.comProp) { const [a, b] = t.dataset.pm.split(':').map(Number); const it = ui.comProp.linhas[a].itens[b]; if (ui.comProp.linhas[a].itens.some((x, j) => j !== b && x.mes === t.value)) { toast('Já existe outro comitê deste cliente neste mês na proposta.', 'warn'); t.value = it.mes; return; } it.mes = t.value; it.avisos = it.avisos.filter(x => !x.startsWith('Ajustado')); if (it.mes !== it.mesOrig) it.avisos.push('Ajustado na revisão'); const y = scrollY; render(); scrollTo(0, y); }
  if (t.name === 'nr_tipo') { $('#nrMast').hidden = t.value !== 'mast'; $('#nrOp').hidden = t.value !== 'operadora'; }
});
document.addEventListener('input', ev => { const t = ev.target; if (t.id === 'cmf_q' && ui.com) { ui.com.q = t.value; clearTimeout(tBusca); tBusca = setTimeout(() => { const p = t.selectionStart; render(); const n = $('#cmf_q'); if (n) { n.focus(); n.setSelectionRange(p, p); } }, 250); } });

/* Contratos contemplados agrupados por produto. Um comitê com Saúde e Odonto continua sendo um comitê. */
function contempladosHtml(cm) {
  const ks = (cm.contratoIds || []).map(contr).filter(Boolean); if (!ks.length) return '';
  return [['saude', 'Saúde'], ['odonto', 'Odonto'], ['', 'Produto a classificar']].map(([p, t]) => { const L = ks.filter(k => (k.produto || '') === p); return L.length ? `<div><b>${t}:</b> ${esc(L.map(k => `${oper(k.operadoraId)?.nome || '?'} · ${k.numero || 's/ nº'}`).join('; '))}</div>` : ''; }).join('');
}
/* ---- src/12c_comites_imp.js ---- */
/* ===================== Comitês: importação do cronograma histórico ===================== */
const CRONO_SIG = { revisar: 'A revisar (sem significado definido)', previsto: 'Previsto / planejado, sem resultado', apresentacao: 'Realizado — apresentação', email: 'Realizado — material por e-mail', falha_mast: 'Não realizado — falha Mast', ignorar: 'Ignorar (não representa comitê)' };
const MES_TOK = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
function mesDoCab(h, anoPadrao) {
  if (typeof h === 'number' && h > 20000 && h < 80000) { const d = parseDataCsat(h); return d.data ? d.data.slice(0, 7) : null; }
  if (h instanceof Date) return u2d(Date.UTC(h.getFullYear(), h.getMonth(), 1)).slice(0, 7);
  const n = normCab(h); const m = n.match(/^([a-z]{3})[a-z]*(?:\s*[\/ -]?\s*(\d{2,4}))?$/); if (!m) return null;
  const i = MES_TOK.indexOf(m[1]); if (i < 0) return null;
  let y = m[2] ? +m[2] : anoPadrao; if (y < 100) y += 2000; return `${y}-${pad(i + 1, 2)}`;
}
function corCelula(c) { const rgb = c && c.s && (c.s.fgColor?.rgb || c.s.bgColor?.rgb); if (!rgb || /^(FFFFFF|FFFFFFFF|000000)$/i.test(rgb)) return ''; return '#' + String(rgb).slice(-6).toUpperCase(); }
function lerCronograma(buf, anoPadrao) {
  const wb = XLSX.read(buf, { type: 'array', cellStyles: true, cellDates: false });
  const linhas = [], legenda = [], avisos = [];
  wb.SheetNames.forEach(aba => {
    const ws = wb.Sheets[aba]; const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: '', blankrows: true });
    if (/legenda/.test(normCab(aba))) { rows.forEach(r => { const t = r.filter(x => String(x).trim()).join(' — '); if (t) legenda.push(t); }); return; }
    const hi = rows.slice(0, 12).findIndex(r => r.some(c => /^(cliente|empresa)/.test(normCab(c))));
    if (hi < 0) { avisos.push(`Aba “${aba}” ignorada: não há coluna Cliente/Empresa nas primeiras linhas.`); return; }
    const cab = rows[hi], col = re => cab.findIndex(c => re.test(normCab(c)));
    const ci = col(/^(cliente|empresa)/), co = col(/operadora|convenio|plano/), cc = col(/curva|classifica|categoria/), cp = col(/periodic|frequen/), cv = col(/inicio|vigencia/);
    const meses = cab.map((h, i) => [i, mesDoCab(h, anoPadrao)]).filter(([i, m]) => m && ![ci, co, cc, cp, cv].includes(i));
    if (!meses.length) { avisos.push(`Aba “${aba}” sem colunas de mês reconhecidas.`); return; }
    rows.slice(hi + 1).forEach((r, k) => {
      const nome = String(r[ci] ?? '').trim(); if (!nome) return;
      const marcas = {};
      meses.forEach(([i, m]) => { const addr = XLSX.utils.encode_cell({ r: hi + 1 + k, c: i }); const v = String(r[i] ?? '').trim(); const cor = corCelula(ws[addr]); if (!v && !cor) return; marcas[m] = `${v ? v.toUpperCase() : '(sem texto)'}${cor ? ' · cor ' + cor : ''}`; });
      const ini = cv >= 0 ? parseDataCsat(r[cv]) : { data: '' };
      linhas.push({ aba, linha: hi + 2 + k, cliente: nome, operadora: co >= 0 ? String(r[co] ?? '').trim() : '', curva: cc >= 0 ? String(r[cc] ?? '').trim() : '', periodicidade: cp >= 0 ? String(r[cp] ?? '').trim() : '', inicio: ini.data || '', inicioTxt: cv >= 0 ? String(r[cv] ?? '') : '', marcas });
    });
  });
  return { linhas, legenda, avisos };
}
function analisarCronograma(p) {
  const marcas = {}, clientes = {};
  p.linhas.forEach(l => {
    Object.entries(l.marcas).forEach(([m, k]) => { const x = marcas[k] || (marcas[k] = { n: 0, ex: [], sig: 'revisar' }); x.n++; if (x.ex.length < 3) x.ex.push(`${l.cliente} · ${fmtMes(m)}`); });
    const key = norm(l.cliente); const c = clientes[key] || (clientes[key] = { nome: l.cliente, linhas: [], curvas: {}, operadoras: new Set(), abas: new Set() });
    c.linhas.push(l); if (l.curva) { const cv = CURVAS.find(x => norm(x) === norm(l.curva)) || l.curva; (c.curvas[cv] = c.curvas[cv] || []).push(l.aba); } if (l.operadora) c.operadoras.add(l.operadora); c.abas.add(l.aba);
  });
  Object.values(clientes).forEach(c => {
    const ex = DB.clientes.find(x => norm(x.nome) === norm(c.nome)) || DB.clientes.find(x => simNome(x.nome, c.nome) >= 0.8);
    c.assoc = ex ? ex.id : 'novo'; const cs = Object.keys(c.curvas); c.divergente = cs.length > 1; c.curva = cs.length === 1 ? cs[0] : '';
    c.operadoras = [...c.operadoras]; c.abas = [...c.abas];
  });
  return { marcas, clientes };
}
function telaCronograma() {
  const s = ui.crono;
  const topo = `<div class="panel"><div class="sec" style="border-top:0"><div class="sec-h"><h2>Importar cronograma histórico de Comitês</h2></div>
    <p class="hint" style="margin-bottom:10px">Fonte histórica com prévia e conferência. Cada linha pode ser cliente × operadora; o sistema unifica por cliente e mês. Nenhuma marcação vira “realizado” automaticamente: o significado de cada marca (texto e cor de fundo) é definido na legenda abaixo. Os anos importados não recebem as metas de 2027.</p>
    <div style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap"><div class="fld" style="width:140px"><label for="cr_ano">Ano das colunas sem ano</label><input class="inp" id="cr_ano" type="number" min="2015" max="2030" value="${s?.ano || anoAtual()}"></div>
      <button class="btn btn-p" data-a="cr-arquivo">Selecionar planilha</button><input type="file" id="crFile" accept=".xlsx,.xls" hidden>${s ? `<span class="hint">${esc(s.arquivo)} · ${s.p.linhas.length} linhas lidas</span>` : ''}</div></div>`;
  if (!s) return topo + `<div class="sec">${DB.cronoLotes.length ? `<h3 style="margin-bottom:6px">Importações anteriores</h3><ul class="hist">${DB.cronoLotes.slice().reverse().map(l => `<li><b>${esc(l.arquivo)}</b> — ${l.criados} comitês criados, ${l.existentes} já existentes, ${l.revisar} a revisar<div class="l2">${fmtDataHora(l.em)} · ${esc(l.por)}</div></li>`).join('')}</ul>` : '<p class="muted">Nenhuma importação de cronograma realizada.</p>'}</div></div>`;
  const a = s.a, cls = Object.values(a.clientes), pendDiv = cls.filter(c => c.divergente && !c.curva && c.assoc !== 'ignorar').length;
  const prev = previaCronograma(s);
  return topo + `${s.p.avisos.length ? `<div class="sec"><div class="alert alert-warn">${s.p.avisos.map(esc).join('<br>')}</div></div>` : ''}
    <div class="sec"><div class="sec-h"><h2>1. Legenda das marcações</h2><span class="hint">Padrão: “A revisar”. Registros a revisar entram como pendência, sem resultado.</span></div>
      ${s.p.legenda.length ? `<div class="alert alert-info" style="margin-bottom:10px"><b>Aba de legenda encontrada:</b><br>${s.p.legenda.slice(0, 12).map(esc).join('<br>')}</div>` : ''}
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Marcação (texto · cor)</th><th class="num">Ocorrências</th><th>Exemplos</th><th>Significado</th></tr></thead><tbody>
      ${Object.entries(a.marcas).map(([k, x], i) => `<tr><td><b>${esc(k)}</b>${k.includes('cor #') ? ` <span class="sw" style="background:${k.split('cor ')[1]}"></span>` : ''}</td><td class="num">${x.n}</td><td class="small">${x.ex.map(esc).join('; ')}</td><td><select class="inp inp-sm" data-crm="${i}" aria-label="Significado de ${esc(k)}">${opts(Object.entries(CRONO_SIG), x.sig, null)}</select></td></tr>`).join('')}</tbody></table></div></div>
    <div class="sec"><div class="sec-h"><h2>2. Clientes</h2><span class="hint">Linhas repetidas por operadora são unificadas. Classificações divergentes exigem escolha.</span></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Cliente na planilha</th><th>Operadoras</th><th>Classificação encontrada</th><th>Classificação a usar</th><th>Associar a</th></tr></thead><tbody>
      ${cls.map((c, i) => `<tr><td><b>${esc(c.nome)}</b><div class="l2">${c.linhas.length} linha(s) · abas: ${esc(c.abas.join(', '))}${c.linhas.some(l => l.periodicidade) ? ' · periodicidade antiga: ' + esc([...new Set(c.linhas.map(l => l.periodicidade).filter(Boolean))].join(', ')) : ''}</div></td><td>${esc(c.operadoras.join(', ') || '—')}</td>
        <td>${Object.entries(c.curvas).map(([k, ab]) => `${esc(k)} <span class="muted small">(${esc([...new Set(ab)].join(', '))})</span>`).join('<br>') || '—'}${c.divergente ? '<div><span class="badge st-pendente">Divergente</span></div>' : ''}</td>
        <td><select class="inp inp-sm" data-crc="${i}" aria-label="Classificação de ${esc(c.nome)}">${opts(CURVAS, c.curva, c.divergente ? 'Escolha…' : '—')}</select></td>
        <td><select class="inp inp-sm" data-cra="${i}" aria-label="Associação de ${esc(c.nome)}">${opts([['novo', 'Criar novo cliente'], ['ignorar', 'Não importar'], ...cliOpts()], c.assoc, null)}</select></td></tr>`).join('')}</tbody></table></div></div>
    <div class="sec"><div class="sec-h"><h2>3. Conferência</h2></div>
      <div class="sum-cards">${[['Comitês a criar', prev.criar.length], ['Já existentes (ignorados)', prev.existentes], ['A revisar', prev.criar.filter(x => x.sig === 'revisar').length], ['Realizados', prev.criar.filter(x => ['apresentacao', 'email'].includes(x.sig)).length], ['Contratos novos', prev.contratos], ['Clientes novos', prev.clientes]].map(([l, v]) => `<div class="sc sc-static"><span class="sc-l">${l}</span><span class="sc-n">${v}</span></div>`).join('')}</div>
      ${prev.criar.length ? `<details style="margin-top:10px"><summary>Ver os ${prev.criar.length} comitês da prévia</summary><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Cliente</th><th>Mês</th><th>Operadoras</th><th>Significado</th><th>Origem</th></tr></thead><tbody>${prev.criar.map(x => `<tr><td>${esc(x.nome)}</td><td>${fmtMes(x.mes)}</td><td>${esc(x.ops.join(', '))}</td><td>${CRONO_SIG[x.sig]}${x.motivo ? `<div class="l2">${esc(x.motivo)}</div>` : ''}</td><td class="small">${esc(x.origem)}</td></tr>`).join('')}</tbody></table></div></details>` : ''}
      ${pendDiv ? `<div class="alert alert-warn" style="margin-top:10px">Escolha a classificação de ${pendDiv} cliente(s) com divergência entre abas/linhas.</div>` : ''}</div>
    <div class="form-foot"><button class="btn" data-a="cr-cancelar">Cancelar</button><button class="btn btn-p" data-a="cr-confirmar" ${pendDiv || !prev.criar.length ? 'disabled' : ''}>Confirmar importação</button></div></div>`;
}
function previaCronograma(s) {
  const r = { criar: [], existentes: 0, contratos: 0, clientes: 0 }, sigDe = k => s.a.marcas[k]?.sig || 'revisar';
  Object.values(s.a.clientes).forEach(c => {
    if (c.assoc === 'ignorar') return; if (c.assoc === 'novo') r.clientes++;
    const ex = c.assoc !== 'novo' ? cli(c.assoc) : null;
    c.operadoras.forEach(o => { if (!ex || !contratosCli(ex.id).some(k => norm(oper(k.operadoraId)?.nome) === norm(o))) r.contratos++; });
    const porMes = {};
    c.linhas.forEach(l => Object.entries(l.marcas).forEach(([m, k]) => { (porMes[m] = porMes[m] || []).push({ k, op: l.operadora, aba: l.aba, linha: l.linha }); }));
    Object.entries(porMes).sort().forEach(([m, xs]) => {
      const sigs = [...new Set(xs.map(x => sigDe(x.k)).filter(x => x !== 'ignorar'))]; if (!sigs.length) return;
      if (ex && DB.comites.some(cm => cm.clienteId === ex.id && cm.mesRef === m && !cm.retirado)) { r.existentes++; return; }
      const sig = sigs.length === 1 ? sigs[0] : 'revisar';
      r.criar.push({ cli: c, nome: c.nome, mes: m, sig, ops: [...new Set(xs.map(x => x.op).filter(Boolean))], marcas: [...new Set(xs.map(x => x.k))], origem: xs.map(x => `${x.aba} L${x.linha}`).join(', '),
        motivo: sigs.length > 1 ? `Marcações com significados diferentes no mesmo mês: ${[...new Set(xs.map(x => x.k))].join(' / ')}` : sig === 'revisar' ? `Marcação “${xs[0].k}” sem significado definido` : '' });
    });
  });
  return r;
}
function confirmarCronograma() {
  const s = ui.crono, prev = previaCronograma(s), em = new Date().toISOString(), lote = 'CR-' + pad(DB.cronoLotes.length + 1, 3);
  let criados = 0, nc = 0, nk = 0;
  const idCli = {};
  Object.values(s.a.clientes).forEach(c => {
    if (c.assoc === 'ignorar') return;
    let x = c.assoc === 'novo' ? null : cli(c.assoc);
    if (!x) { x = ensureCli({ id: 'c' + Date.now().toString(36) + (nc++), nome: c.nome, vinculo: 'Consultoria', vinculoOutro: '', tipoCliente: c.curva || '' }); x.modulos.comites = true; DB.clientes.push(x); histCli(x, 'Cadastro', `Criado pela importação do cronograma (${lote}). Completar unidades e contatos.`); }
    else if (c.curva && x.tipoCliente !== c.curva) histCli(x, 'Importação', `Cronograma ${lote} indica classificação ${c.curva}; cadastro atual (${x.tipoCliente || '—'}) mantido. A classificação histórica fica nos comitês importados.`);
    idCli[norm(c.nome)] = x.id;
    c.operadoras.forEach(o => {
      let op = DB.operadoras.find(z => norm(z.nome) === norm(o)); if (!op) { op = { id: 'o' + Date.now().toString(36) + nk, nome: o, ativo: true }; DB.operadoras.push(op); }
      const ini = c.linhas.find(l => l.operadora === o && l.inicio)?.inicio || '';
      let k = contratosCli(x.id).find(z => z.operadoraId === op.id);
      if (!k) { k = { id: 'k' + Date.now().toString(36) + (nk++), clienteId: x.id, operadoraId: op.id, numero: '', inicioVigencia: ini, breakEven: null, ativo: true, hist: [{ em, por: usr().nome, texto: `Criado pela importação do cronograma ${lote}.` }] }; DB.contratos.push(k); }
      else if (ini && k.inicioVigencia && ini !== k.inicioVigencia) k.hist = [...(k.hist || []), { em, por: usr().nome, texto: `Cronograma ${lote} informa início de contrato ${fmtData(ini)}; cadastro (${fmtData(k.inicioVigencia)}) mantido.` }];
    });
  });
  prev.criar.forEach(p => {
    const cid = idCli[norm(p.nome)]; const c = cli(cid);
    const ks = contratosCli(cid).filter(k => p.ops.some(o => norm(oper(k.operadoraId)?.nome) === norm(o)));
    const cm = novoComiteBase({ clienteId: cid, mesRef: p.mes, origem: 'importacao', loteCrono: lote, classificacao: p.cli.curva || '', contratoIds: ks.map(k => k.id), contratoRefId: c.contratoRefId || '', relacionamento: c.relacionamento?.nome || '',
      periodicidadeOrigem: [...new Set(p.cli.linhas.map(l => l.periodicidade).filter(Boolean))].join(', ') });
    if (p.sig === 'apresentacao' || p.sig === 'email') cm.entregas.push({ tipo: p.sig, data: '', mes: p.mes, historico: true, justificativa: p.sig === 'email' ? 'Registro histórico importado do cronograma.' : '', destinatarios: '', em, por: usr().nome });
    if (p.sig === 'falha_mast') cm.falha = { tipo: 'mast', categoria: 'processo', detalhe: `Registro histórico importado do cronograma (marca ${p.marcas.join(' / ')}).`, em, por: usr().nome, resolvida: null };
    if (p.sig === 'revisar') cm.revisao = { motivo: p.motivo };
    cm.hist.push({ em, por: usr().nome, tipo: 'Importação', texto: `Cronograma ${lote} (${s.arquivo}): ${p.origem}; marca ${p.marcas.join(' / ')} → ${CRONO_SIG[p.sig]}. Classificação usada: ${p.cli.curva || 'não informada'}.` });
    DB.comites.push(cm); criados++;
  });
  DB.cronoLotes.push({ id: lote, arquivo: s.arquivo, em, por: usr().nome, criados, existentes: prev.existentes, revisar: prev.criar.filter(x => x.sig === 'revisar').length });
  salvar(); ui.crono = null; toast(`${criados} comitês importados (${lote}).`); render();
}

/* ===================== CSAT dos Comitês (pesquisa própria, importação Pivot BI) ===================== */
const COM_CSAT_CAMPOS = [['respostaId', 'Identificador da resposta (resposta_id)', true], ['empresa', 'Empresa', true], ['data', 'Data do comitê/evento', false], ['conteudo', 'Pergunta de CONTEÚDO', true], ['clareza', 'Pergunta de CLAREZA', true]];
function telaCsatComites() {
  const s = ui.ccImp, R = DB.comCsat.respostas, imp = pode('csat_importar'), rev = pode('csat_revisar') || pode('com_resultado');
  const ag = R.filter(r => !r.comiteId && !r.excluida && !r.teste);
  let corpo = '';
  if (s && s.parsed) {
    const cab = s.parsed.cab;
    corpo = `<div class="sec"><div class="sec-h"><h2>Mapeamento das colunas · ${esc(s.arquivo)}</h2></div>
      <p class="hint" style="margin-bottom:10px">As perguntas de conteúdo e clareza da pesquisa de Comitês não são presumidas a partir da pesquisa de Ações: selecione e confirme cada coluna. Recomendação e perguntas genéricas não substituem essas perguntas.</p>
      <div class="grid">${fld('cc_nome', 'Nome da pesquisa de Comitês (origem)', `<input class="inp" id="cc_nome" value="${esc(s.nome || '')}" maxlength="80">`, { req: 1, cls: 'full' })}
      ${COM_CSAT_CAMPOS.map(([k, l, req]) => fld('cc_' + k, l, `<select class="inp" id="cc_${k}">${opts(cab.map((h, i) => [i, h || `(coluna ${i + 1})`]), s.map[k] ?? '', 'Selecione a coluna')}</select>`, { req, cls: 'c6' })).join('')}
      <div class="full"><label class="check"><input type="checkbox" id="cc_conf"> Confirmo que as colunas de conteúdo e clareza correspondem às perguntas da pesquisa de Comitês</label><div class="err-msg" id="err_cc_conf"></div></div></div>
      <div class="form-foot" style="margin:14px -20px -18px"><button class="btn" data-a="cc-cancelar">Cancelar</button><button class="btn btn-p" data-a="cc-gravar">Importar respostas</button></div></div>`;
  }
  const media = calcCsatComites({ mesDe: '', mesAte: '' });
  return `<div class="panel"><div class="sec" style="border-top:0"><div class="sec-h"><h2>Avaliações dos Comitês</h2>${imp ? `<div class="actions"><button class="btn btn-p" data-a="cc-arquivo">Importar pesquisa (Pivot BI)</button><input type="file" id="ccFile" accept=".xlsx,.xls" hidden></div>` : ''}</div>
    <p class="hint">Escala 1 a 5. Por comitê: média das notas válidas de conteúdo e clareza. Consolidado: média das médias dos comitês avaliados (cada comitê com o mesmo peso). Só comitês apresentados; entregas por e-mail ficam fora. Respostas sem vínculo confirmado, testes e duplicidades não entram. Dados pessoais de respondentes não são guardados.</p>
    <dl class="kv" style="margin-top:12px"><div><dt>Consolidado (todos os períodos)</dt><dd><b>${fmtMedia(media.media)}</b> · ${media.avaliados.length} de ${media.apresentados} comitês apresentados avaliados</dd></div><div><dt>Meta 2027</dt><dd>${fmtMedia(csatComiteMeta())}</dd></div><div><dt>Respostas importadas</dt><dd>${R.length}</dd></div><div><dt>Aguardando vínculo</dt><dd>${ag.length}</dd></div></dl></div>
    ${corpo}
    <div class="sec"><div class="sec-h"><h2>Respostas aguardando vínculo</h2></div>${ag.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Resposta</th><th>Empresa</th><th>Data</th><th class="num">Conteúdo</th><th class="num">Clareza</th><th>Comitê apresentado</th>${rev ? '<th class="act"></th>' : ''}</tr></thead><tbody>
      ${ag.map(r => { const sug = sugerirComites(r); return `<tr><td>${esc(r.respostaId)}<div class="l2">${esc(DB.comCsat.origens.find(o => o.id === r.origemId)?.nome || '')}</div></td><td>${esc(r.d.empresa)}</td><td>${r.d.data ? fmtData(r.d.data) : '—'}</td><td class="num">${r.d.conteudo.status === 'valida' ? r.d.conteudo.valor : `<span class="muted">${esc(r.d.conteudo.txt || 'vazia')}</span>`}</td><td class="num">${r.d.clareza.status === 'valida' ? r.d.clareza.valor : `<span class="muted">${esc(r.d.clareza.txt || 'vazia')}</span>`}</td>
        <td>${rev ? `<select class="inp inp-sm" id="ccv_${r.id}" aria-label="Comitê para ${esc(r.respostaId)}">${opts(sug.lista.map(cm => [cm.id, `${cm.id} · ${cli(cm.clienteId).nome} · ${fmtData(dataApresentacao(cm))}`]), sug.auto, 'Escolha o comitê')}</select>` : '—'}</td>${rev ? `<td class="act nowrap"><button class="btn btn-sm btn-p" data-a="cc-vinc" data-id="${r.id}">Confirmar vínculo</button> <button class="btn btn-sm" data-a="cc-teste" data-id="${r.id}">Teste</button></td>` : ''}</tr>`; }).join('')}</tbody></table></div>` : '<p class="muted">Nenhuma resposta aguardando vínculo.</p>'}</div>
    <div class="sec"><div class="sec-h"><h2>Comitês avaliados</h2></div>${media.avaliados.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Comitê</th><th>Cliente</th><th>Apresentação</th><th class="num">Respostas</th><th class="num">Notas válidas</th><th class="num">Média</th></tr></thead><tbody>${media.avaliados.map(x => `<tr><td><a href="#comite-${x.cm.id}">${x.cm.id}</a></td><td>${esc(cli(x.cm.clienteId).nome)}</td><td>${fmtData(dataApresentacao(x.cm))}</td><td class="num">${x.r.resp}</td><td class="num">${x.r.n}</td><td class="num"><b>${fmtMedia(x.r.media)}</b></td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Nenhum comitê avaliado.</p>'}</div></div>`;
}
function sugerirComites(r) {
  const ap = DB.comites.filter(cm => temApresentacao(cm) && !cm.retirado);
  const sc = cm => simNome(cli(cm.clienteId).nome, r.d.empresa) + (r.d.data && dataApresentacao(cm) && Math.abs(d2u(r.d.data) - d2u(dataApresentacao(cm))) <= 7 * 864e5 ? 1 : 0);
  const L = ap.map(cm => ({ cm, s: sc(cm) })).sort((a, b) => b.s - a.s);
  return { lista: L.map(x => x.cm), auto: L[0] && L[0].s >= 1.5 ? L[0].cm.id : '' };
}
function gravarCsatComites() {
  const s = ui.ccImp, e = {}, map = {};
  COM_CSAT_CAMPOS.forEach(([k, , req]) => { const v = $('#cc_' + k).value; if (v !== '') map[k] = +v; else if (req) e['cc_' + k] = 'Selecione a coluna.'; });
  const nome = mv('cc_nome'); if (!nome) e.cc_nome = 'Informe o nome da pesquisa.';
  ['conteudo', 'clareza'].forEach(k => { if (map[k] != null && /recomend|nps|indicaria/.test(normCab(s.parsed.cab[map[k]]))) e['cc_' + k] = 'Coluna de recomendação não substitui conteúdo/clareza.'; });
  if (map.conteudo != null && map.conteudo === map.clareza) e.cc_clareza = 'Conteúdo e clareza devem ser colunas diferentes.';
  if (!$('#cc_conf').checked) e.cc_conf = 'Confirme o mapeamento.';
  if (mostrarErros(e, $('#main'))) return;
  const em = new Date().toISOString(); let org = DB.comCsat.origens.find(o => norm(o.nome) === norm(nome));
  if (!org) { org = { id: 'OC-' + pad(DB.comCsat.origens.length + 1, 2), nome, colunas: { conteudo: s.parsed.cab[map.conteudo], clareza: s.parsed.cab[map.clareza] }, em, por: usr().nome }; DB.comCsat.origens.push(org); }
  const lote = 'LC-' + pad(DB.comCsat.lotes.length + 1, 3); let novos = 0, dup = 0, teste = 0, semId = 0;
  s.parsed.linhas.forEach(l => {
    const rid = String(l[map.respostaId] ?? '').trim(); if (!rid) { semId++; return; }
    if (DB.comCsat.respostas.some(r => r.origemId === org.id && r.respostaId === rid)) { dup++; return; }
    const emp = String(l[map.empresa] ?? '').trim(), t = ehTeste(emp); if (t) teste++;
    DB.comCsat.respostas.push({ id: 'RC-' + Date.now().toString(36) + novos, origemId: org.id, respostaId: rid, loteId: lote, teste: t, excluida: null, comiteId: '',
      d: { empresa: emp, data: map.data != null ? parseDataCsat(l[map.data]).data : '', conteudo: parseNotaCsat(l[map.conteudo]), clareza: parseNotaCsat(l[map.clareza]) }, hist: [{ em, por: usr().nome, tipo: 'Importação', texto: `Lote ${lote}.` }] });
    novos++;
  });
  DB.comCsat.lotes.push({ id: lote, origemId: org.id, arquivo: s.arquivo, em, por: usr().nome, novos, dup, teste, semId });
  salvar(); ui.ccImp = null; toast(`${novos} respostas importadas (${dup} já importadas, ${teste} suspeitas de teste, ${semId} sem identificador). Confirme os vínculos.`); render();
}
Object.assign(acoesClique, {
  'cr-arquivo': () => { if (!xlsxOk()) return toast('Importação indisponível: a biblioteca de planilhas não foi carregada.', 'err'); $('#crFile').value = ''; $('#crFile').click(); },
  'cr-cancelar': () => { ui.crono = null; render(); },
  'cr-confirmar': () => confirmarCronograma(),
  'cc-arquivo': () => { if (!xlsxOk()) return toast('Importação indisponível: a biblioteca de planilhas não foi carregada.', 'err'); $('#ccFile').value = ''; $('#ccFile').click(); },
  'cc-cancelar': () => { ui.ccImp = null; render(); },
  'cc-gravar': () => gravarCsatComites(),
  'cc-vinc': el => { const r = DB.comCsat.respostas.find(x => x.id === el.dataset.id), v = $('#ccv_' + r.id).value; if (!v) return toast('Escolha o comitê.', 'warn'); r.comiteId = v; r.hist.push({ em: new Date().toISOString(), por: usr().nome, tipo: 'Vínculo', texto: `Vinculada ao comitê ${v}.` }); histCom(comite(v), 'CSAT', `Resposta ${r.respostaId} vinculada.`); salvar(); render(); toast('Vínculo confirmado.'); },
  'cc-teste': el => { const r = DB.comCsat.respostas.find(x => x.id === el.dataset.id); r.teste = true; r.hist.push({ em: new Date().toISOString(), por: usr().nome, tipo: 'Teste', texto: 'Marcada como teste; fora do cálculo.' }); salvar(); render(); },
});
document.addEventListener('change', async ev => {
  const t = ev.target;
  if (t.id === 'crFile' && t.files[0]) { const f = t.files[0]; try { const p = lerCronograma(await f.arrayBuffer(), +($('#cr_ano')?.value || anoAtual())); ui.crono = { arquivo: f.name, ano: +($('#cr_ano')?.value || anoAtual()), p, a: analisarCronograma(p) }; } catch (e) { toast('Não foi possível ler a planilha: ' + e.message, 'err'); ui.crono = null; } render(); }
  if (t.dataset.crm != null && ui.crono) { Object.values(ui.crono.a.marcas)[+t.dataset.crm].sig = t.value; const y = scrollY; render(); scrollTo(0, y); }
  if (t.dataset.crc != null && ui.crono) { Object.values(ui.crono.a.clientes)[+t.dataset.crc].curva = t.value; const y = scrollY; render(); scrollTo(0, y); }
  if (t.dataset.cra != null && ui.crono) { Object.values(ui.crono.a.clientes)[+t.dataset.cra].assoc = t.value; const y = scrollY; render(); scrollTo(0, y); }
  if (t.id === 'ccFile' && t.files[0]) { const f = t.files[0]; try { ui.ccImp = { arquivo: f.name, nome: sugestaoOrigem(f.name), parsed: lerPlanilhaCsat(await f.arrayBuffer()), map: {} }; const c = ui.ccImp.parsed.cab.map(normCab); const id = c.findIndex(h => h === 'resposta id' || h === 'resposta_id' || h === 'id'); if (id >= 0) ui.ccImp.map.respostaId = id; } catch (e) { toast('Não foi possível ler o arquivo: ' + e.message, 'err'); ui.ccImp = null; } render(); }
});
/* ---- src/13_sin.js ---- */
/* ===================== Envio de Sinistralidade ===================== */
const BASES_SIN = { aguardando: 'Aguardando', parciais: 'Parciais', completas: 'Completas' };
const CANAIS_SIN = { mast_digital: 'Mast Digital', email: 'E-mail' };
const JUST_SIN = { operadora: 'Atraso da operadora', processo: 'Erro de processo Mast' };
const ACION_SIT = { aberto: 'Aberto', andamento: 'Em andamento', concluido: 'Concluído' };
const EST_SIN = {
  no_prazo: ['No prazo', 'st-realizada'], atrasada: ['Entregue com atraso', 'st-pendente'], vencida: ['Atrasado · sem envio', 'st-cancelada-err'],
  em_aberto: ['Dentro do prazo', 'st-agendada'], aguardando: ['Aguardando operadora', 'st-precificacao'], sem_base: ['Entregue · falta data das bases', 'st-pendente'],
};
const sinO = id => byId(DB.sinObrig || [], id);
const diaDoMes = (m, d) => `${m}-${pad(d, 2)}`;
/* v8: a regra de prazo gravada na obrigação prevalece (não recalcula em silêncio se o contrato mudar). */
const amilSin = o => o.regra?.prazo ? o.regra.prazo === 'amil_dia10' : ehAmil(contr(o.contratoId)?.operadoraId);
const ehDiaUtil = d => { const w = diaSemana(d); return w !== 0 && w !== 6 && !feriados(+d.slice(0, 4)).has(d); };
/* Amil: dia 10 do mês de referência; se cair em fim de semana ou feriado, desloca para o dia útil seguinte (decisão de 25/11/2026). */
function diaAmil(m) { let d = diaDoMes(m, 10); if ((DB.config?.amilRegra || 'proximo_util') === 'proximo_util') while (!ehDiaUtil(d)) d = addDias(d, 1); return d; }
const marcoSin = o => amilSin(o) ? diaAmil(o.refMes) : diaDoMes(o.refMes, 15);
/* Odonto segue o mesmo prazo de Saúde (decisão de 01/12/2026), sempre por contrato: cada contrato tem a sua obrigação, bases e envios.
   Prazo interno: Amil = dia 10 do mês de referência, deslocado para o dia útil seguinte quando não for dia útil. Demais = 7 dias úteis a partir do próximo dia útil após bases completas. */
function prazoSin(o) {
  if (amilSin(o)) { const d = diaAmil(o.refMes), desl = d !== diaDoMes(o.refMes, 10); return { data: d, regra: `Amil: dia 10 do mês de referência${desl ? ` (cai em fim de semana ou feriado; deslocado para o dia útil seguinte, ${fmtData(d)})` : ''}` }; }
  if (o.bases === 'completas' && o.dataBasesCompletas) return { data: addDiasUteis(o.dataBasesCompletas, 7), regra: `7 dias úteis após bases completas em ${fmtData(o.dataBasesCompletas)}` };
  return { data: '', regra: 'Prazo não iniciado: bases ainda não completas' };
}
const primeiroEnvio = o => (o.envios || []).filter(e => e.data && CANAIS_SIN[e.canal]).slice().sort((a, b) => a.data.localeCompare(b.data))[0] || null;
function estadoSin(o, hoje) {
  hoje = hoje || hojeSP();
  const p = prazoSin(o), e = primeiroEnvio(o), ent = e?.data || '', marco = marcoSin(o), amil = amilSin(o);
  let k, medido = false;
  if (ent) { if (!p.data) k = 'sem_base'; else { medido = true; k = ent <= p.data ? 'no_prazo' : 'atrasada'; } }
  else if (!amil && !p.data) k = 'aguardando';
  else if (hoje > p.data) { k = 'vencida'; medido = true; }
  else k = 'em_aberto';
  const atrasoInterno = !!p.data && (ent ? ent > p.data : hoje > p.data);
  const passouMarco = ent ? ent > marco : hoje > marco;
  const motivos = [];
  if (passouMarco) motivos.push(ent ? `Entrega após o dia ${amil ? 10 : 15}` : `Pendente após o dia ${amil ? 10 : 15}`);
  if (!amil && atrasoInterno) motivos.push('Prazo interno de 7 dias úteis descumprido');
  const justObrig = motivos.length > 0;
  const be = o.breakEven, sin = o.sinistralidade;
  const linearExig = sin != null && be != null && sin > be;
  return { k, medido, p, e, ent, marco, amil, antecipado: !!ent && ent < o.refMes + '-01', atrasoInterno, passouMarco, motivos, justObrig, faltaJust: justObrig && !o.justificativa,
    linearExig, linearFalta: linearExig && o.linear?.enviado !== true, beFalta: sin != null && be == null, ausente: !ent && hoje > marco };
}
function badgeSin(o) { const s = estadoSin(o), [t, c] = EST_SIN[s.k]; return `<span class="badge ${c}">${t}</span>${s.antecipado ? ' <span class="badge st-info nodot">Antecipado</span>' : ''}`; }
function sinNoFiltro(o, f) {
  if (o.retirada) return false;
  if (f.mesDe && o.refMes < f.mesDe) return false; if (f.mesAte && o.refMes > f.mesAte) return false;
  if (f.clienteId && o.clienteId !== f.clienteId) return false; if (f.unidadeId && o.unidadeId !== f.unidadeId) return false;
  if (f.curva && (o.curva || curvaCli(cli(o.clienteId))) !== f.curva) return false;
  if (f.operadoraId && contr(o.contratoId)?.operadoraId !== f.operadoraId) return false;
  if (f.produto && prodDoObrig(o) !== (f.produto === 'sem' ? '' : f.produto)) return false;
  return true;
}
/* Indicador de prazo: primeira disponibilização × prazo, associado ao mês de referência da obrigação.
   População medida: entregues (no prazo ou com atraso) + vencidas sem entrega. Fora: em aberto dentro do prazo e aguardando operadora. */
function calcSin(f) {
  const L = (DB.sinObrig || []).filter(o => sinNoFiltro(o, f)), S = L.map(o => ({ o, s: estadoSin(o) }));
  const by = k => S.filter(x => x.s.k === k);
  const medidos = S.filter(x => x.s.medido), noPrazo = by('no_prazo');
  const canais = { mast_digital: 0, email: 0 }; S.forEach(x => (x.o.envios || []).forEach(e => { if (canais[e.canal] != null) canais[e.canal]++; }));
  return { L, S, previstas: L.length, basesCompletas: L.filter(o => o.bases === 'completas').length, entregues: S.filter(x => x.s.ent), antecipadas: S.filter(x => x.s.antecipado),
    noPrazo, atrasadas: by('atrasada'), vencidas: by('vencida'), emAberto: by('em_aberto'), aguardando: by('aguardando'), semBase: by('sem_base'), pendentes: S.filter(x => !x.s.ent),
    medidos, pct: medidos.length ? noPrazo.length / medidos.length * 100 : null, canais, lineares: L.filter(o => o.linear?.enviado === true).length,
    faltaJust: S.filter(x => x.s.faltaJust), linearFalta: S.filter(x => x.s.linearFalta) };
}
const sinMeta = () => DB.config?.metas?.sinPrazo ?? 100;
/* Três obrigações mensais consecutivas não regularizadas (marcos 10/15), por contrato. */
function sequenciasPendentes(f) {
  const r = [], prod = f?.produto ? (f.produto === 'sem' ? '' : f.produto) : null;
  (DB.contratos || []).filter(k => prod == null || (k.produto || '') === prod).forEach(k => {
    const L = DB.sinObrig.filter(o => o.contratoId === k.id && !o.retirada).sort((a, b) => a.refMes.localeCompare(b.refMes));
    let run = [];
    const fecha = () => { if (run.length >= 3) r.push({ contratoId: k.id, clienteId: k.clienteId, refs: run.map(o => o.refMes), obrig: run.slice() }); run = []; };
    L.forEach(o => { const s = estadoSin(o); if (s.ausente && (!run.length || difMeses(run[run.length - 1].refMes, o.refMes) === 1)) run.push(o); else { fecha(); if (s.ausente) run.push(o); } });
    fecha();
  });
  return r.map(x => { const lim = marcoSin(x.obrig[2]); const ac = DB.sinAcion.filter(a => a.contratoId === x.contratoId && a.data >= lim.slice(0, 7) + '-01').sort((a, b) => b.data.localeCompare(a.data))[0] || null; return { ...x, acionamento: ac }; });
}
function sinaisCliente(cid, f) {
  const prod = f?.produto ? (f.produto === 'sem' ? '' : f.produto) : null;
  const S = DB.sinObrig.filter(o => o.clienteId === cid && !o.retirada && (prod == null || prodDoObrig(o) === prod)).map(o => ({ o, s: estadoSin(o) }));
  return { aguardando: S.filter(x => x.s.k === 'aguardando').length, vencidas: S.filter(x => x.s.k === 'vencida').length, faltaJust: S.filter(x => x.s.faltaJust).length };
}
function novaObrig(o) {
  DB.seqSin = (DB.seqSin || 0) + 1; const k = contr(o.contratoId), c = cli(k.clienteId), regra = regraSinAtual(k);
  /* v8: bases por item e regra vigente registrada na geração (exigido pelo servidor). Amil não recebe "completas" automático: o prazo do dia 10 independe das bases. */
  const r = Object.assign({ id: 'SN-' + pad(DB.seqSin, 4), clienteId: k.clienteId, unidadeId: '', contratoId: k.id, refMes: o.refMes, competencia: '', bases: 'aguardando', dataBasesCompletas: '', sinistralidade: null, acumDe: '', acumAte: '',
    breakEven: k.breakEven ?? null, curva: curvaCli(c), envios: [], linear: { enviado: null, data: '' }, justificativa: null, justHist: [], obs: '', hist: [],
    regra, basesItens: regra.bases.map(i => ({ k: i.k, t: i.t, data: '', em: '', por: '' })), basesHist: [], regraHist: [] }, o);
  return recalcBases(r);
}
function histSin(o, tipo, texto) { o.hist.push({ em: new Date().toISOString(), por: usr().nome, tipo, texto }); }
function gerarObrigMes(m) {
  let n = 0, ja = 0;
  DB.clientes.filter(c => cliSinistroAtivo(c, m + '-01')).forEach(c => contratosCli(c.id).filter(k => k.ativo !== false && k.sinistro === true).forEach(k => {
    if (DB.sinObrig.some(o => o.contratoId === k.id && o.refMes === m)) { ja++; return; }
    const o = novaObrig({ contratoId: k.id, refMes: m }); histSin(o, 'Cadastro', `Obrigação de ${fmtMes(m)} gerada para ${nomeContrato(k)}.`); DB.sinObrig.push(o); n++;
  }));
  return { n, ja };
}
/* ----- Exemplos fictícios (datas relativas ao mês atual) ----- */
/* ---- src/13b_sin_ui.js ---- */
/* ===================== Sinistralidade: telas ===================== */
function sinPadrao() { const M = hojeSP().slice(0, 7); return { tab: 'obrig', modo: 'cards', mesDe: addMesYM(M, -2), mesAte: addMesYM(M, 1), clienteId: '', operadoraId: '', est: '', q: '' }; }
PAGINAS.sinistralidade = () => {
  if (!ui.sin) ui.sin = sinPadrao();
  const tabs = [['obrig', 'Obrigações mensais'], ['recorrentes', 'Pendências recorrentes'], ['calendario', 'Calendário e regras']];
  const corpo = ui.sin.tab === 'recorrentes' ? telaRecorrentes() : ui.sin.tab === 'calendario' ? telaCalendario() : telaObrig();
  return `<div class="ah-head"><div><h1 class="pg-t">Envio de Sinistralidade</h1><p class="ah-sub">Obrigações mensais por cliente e operadora/contrato. Datas de recebimento e de envio são informadas manualmente; não há integração com o Mast Digital.</p></div>
    <div class="actions">${pode('sin_gerenciar') ? `<button class="btn" data-a="sn-gerar">Gerar obrigações do mês</button><button class="btn btn-p" data-a="sn-nova">${IC.mais}Nova obrigação</button>` : ''}</div></div>
    <div class="tabs" role="tablist">${tabs.map(([k, x]) => `<button role="tab" aria-selected="${ui.sin.tab === k}" class="${ui.sin.tab === k ? 'on' : ''}" data-a="sn-tab" data-v="${k}">${x}</button>`).join('')}</div>${corpo}`;
};
function telaObrig() {
  const f = ui.sin, k = calcSin(f), q = norm(f.q);
  const L = k.S.filter(x => (!f.est || (f.est === 'faltaJust' ? x.s.faltaJust : f.est === 'linear' ? x.s.linearFalta : f.est === 'antecipado' ? x.s.antecipado : x.s.k === f.est)) && (!q || norm(cli(x.o.clienteId)?.nome + ' ' + x.o.id).includes(q)))
    .sort((a, b) => (b.o.refMes + cli(a.o.clienteId).nome).localeCompare(a.o.refMes + cli(b.o.clienteId).nome) || cli(a.o.clienteId).nome.localeCompare(cli(b.o.clienteId).nome));
  const ESTS = [...Object.entries(EST_SIN).map(([k, v]) => [k, v[0]]), ['antecipado', 'Envio antecipado'], ['faltaJust', 'Justificativa faltante'], ['linear', 'Sinistro Linear não enviado']];
  return `<section class="panel" style="padding:12px 16px;display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">
      <div class="fld f-date"><label for="snf_de">Referência de</label><input type="month" class="inp" id="snf_de" data-sn="mesDe" value="${f.mesDe}"></div>
      <div class="fld f-date"><label for="snf_ate">até</label><input type="month" class="inp" id="snf_ate" data-sn="mesAte" value="${f.mesAte}"></div>
      <div class="fld" style="width:220px"><label for="snf_cli">Cliente</label><select class="inp" id="snf_cli" data-sn="clienteId">${opts(cliOpts(c => c.modulos?.sinistro || DB.sinObrig.some(o => o.clienteId === c.id)), f.clienteId, 'Todos')}</select></div>
      <div class="fld" style="width:170px"><label for="snf_op">Operadora</label><select class="inp" id="snf_op" data-sn="operadoraId">${opts(DB.operadoras.map(o => [o.id, o.nome]), f.operadoraId, 'Todas')}</select></div>
      <div class="fld" style="width:230px"><label for="snf_est">Situação</label><select class="inp" id="snf_est" data-sn="est">${opts(ESTS, f.est, 'Todas')}</select></div>
      <div class="fld" style="flex:1;min-width:150px"><label for="snf_q">Buscar</label><input type="search" class="inp" id="snf_q" data-sn="q" value="${esc(f.q)}" placeholder="Cliente ou número"></div>
      <div class="seg" role="group" aria-label="Visualização"><button data-a="sn-modo" data-v="cards" class="${(f.modo || 'cards') === 'cards' ? 'on' : ''}">Cards por cliente</button><button data-a="sn-modo" data-v="tabela" class="${f.modo === 'tabela' ? 'on' : ''}">Tabela</button></div>
      <button class="btn btn-g" data-a="sn-limpar">Limpar</button></section>
    ${(f.modo || 'cards') === 'cards' ? telaCardsSin() : `
    <div class="sum-cards" style="margin-top:14px">${[['No prazo', k.pct == null ? SEM_BASE : fmtPctV(k.pct), k.medidos.length ? `${k.noPrazo.length} de ${k.medidos.length} medidas · meta proposta ${sinMeta()}%` : 'nenhuma obrigação medida'], ['Em aberto (no prazo)', k.emAberto.length, 'fora da medição'], ['Prazo vencido', k.vencidas.length + k.atrasadas.length, `${k.vencidas.length} sem entrega · ${k.atrasadas.length} entregues com atraso`], ['Aguardando operadora', k.aguardando.length, 'bases incompletas'], ['Justificativa faltante', k.faltaJust.length, 'marco do dia 10/15 ou prazo interno'], ['Antecipadas', k.antecipadas.length, 'contam no mês de referência']]
      .map(([l, v, s]) => `<div class="sc sc-static"><span class="sc-l">${l}</span><span class="sc-n">${v}</span><span class="sc-s">${s}</span></div>`).join('')}</div>
    <div class="panel" style="margin-top:14px">${L.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Referência</th><th>Cliente</th><th>Operadora / contrato</th><th>Competência</th><th>Bases</th><th>Prazo interno</th><th>1ª disponibilização</th><th>Situação</th><th>Alertas</th></tr></thead><tbody>
      ${L.map(({ o, s }) => `<tr class="click" data-a="sn-abrir" data-id="${o.id}"><td class="nowrap"><b>${fmtMes(o.refMes)}</b><div class="l2"><a href="#sin-${o.id}">${o.id}</a></div></td><td>${esc(cli(o.clienteId)?.nome)}</td><td>${esc(nomeContrato(contr(o.contratoId)))}</td><td>${o.competencia ? fmtMes(o.competencia) : '<span class="muted">—</span>'}</td>
        <td>${BASES_SIN[o.bases]}${o.dataBasesCompletas ? `<div class="l2">${fmtData(o.dataBasesCompletas)}</div>` : ''}</td><td class="nowrap">${s.p.data ? fmtData(s.p.data) : '<span class="muted">não iniciado</span>'}${s.amil ? '<div class="l2">Amil · dia 10</div>' : ''}</td>
        <td class="nowrap">${s.e ? `${fmtData(s.e.data)}<div class="l2">${CANAIS_SIN[s.e.canal]}</div>` : '—'}</td><td>${badgeSin(o)}</td>
        <td>${[s.faltaJust ? 'Justificativa faltante' : '', s.justObrig && o.justificativa ? 'Justificada' : '', s.linearFalta ? 'Sinistro Linear não enviado' : '', s.beFalta ? 'Break-even não cadastrado' : ''].filter(Boolean).map(t => `<span class="badge ${t === 'Justificada' ? 'st-cancelada nodot' : 'st-pendente'}">${t}</span>`).join(' ') || '—'}</td></tr>`).join('')}</tbody></table></div>` : '<div class="empty"><b>Nenhuma obrigação para estes filtros.</b></div>'}</div>
    <p class="rule-note">Competência dos dados, mês de referência da entrega prevista e data real do envio são informações distintas. Cada envio pertence à obrigação escolhida; envios antecipados contam no mês de referência e uma entrega atrasada não é transferida para outro mês.</p>`}`;
}
function telaRecorrentes() {
  const f = ui.sin, seqs = sequenciasPendentes(f), j = pode('sin_justificar');
  const cls = DB.clientes.filter(c => DB.sinObrig.some(o => o.clienteId === c.id)).map(c => ({ c, s: sinaisCliente(c.id, f) })).filter(x => x.s.aguardando + x.s.vencidas + x.s.faltaJust);
  return `<section class="fbar"><div class="fld" style="width:170px"><label for="snr_prod">Produto</label><select class="inp" id="snr_prod" data-sn="produto">${opts([['saude', 'Saúde'], ['odonto', 'Odonto'], ['sem', 'Produto a classificar']], f.produto || '', 'Todos')}</select></div></section>
  <div class="panel"><div class="sec" style="border-top:0"><div class="sec-h"><h2>Três obrigações mensais consecutivas não regularizadas</h2></div>
    <p class="hint" style="margin-bottom:10px">Ausência mensal pelo marco do dia 10 (Amil) ou 15 (demais), separada do prazo interno de 7 dias úteis. São três referências consecutivas, não 90 dias corridos. O acionamento não regulariza a entrega.</p>
    ${seqs.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Cliente</th><th>Contrato</th><th>Referências pendentes</th><th>Acionamento do Relacionamento</th>${j ? '<th class="act"></th>' : ''}</tr></thead><tbody>${seqs.map(x => `<tr><td><b>${esc(cli(x.clienteId).nome)}</b></td><td>${esc(nomeContrato(contr(x.contratoId)))}</td><td>${x.refs.map(fmtMes).join(', ')}</td>
      <td>${x.acionamento ? `<span class="badge ${x.acionamento.situacao === 'concluido' ? 'st-realizada' : 'st-agendada'}">${ACION_SIT[x.acionamento.situacao]}</span> ${fmtData(x.acionamento.data)} · ${esc(x.acionamento.profissional)}<div class="l2">${esc(x.acionamento.acao)} · retorno até ${fmtData(x.acionamento.prazoRetorno)}</div>` : '<span class="badge st-pendente">Acionamento obrigatório não registrado</span>'}</td>
      ${j ? `<td class="act"><button class="btn btn-sm ${x.acionamento ? '' : 'btn-p'}" data-a="sn-acion" data-k="${x.contratoId}" data-refs="${x.refs.join(',')}" data-id="${x.acionamento?.id || ''}">${x.acionamento ? 'Atualizar' : 'Registrar acionamento'}</button></td>` : ''}</tr>`).join('')}</tbody></table></div>` : '<p class="muted">Nenhum contrato com três referências consecutivas pendentes.</p>'}</div>
    <div class="sec"><div class="sec-h"><h2>Clientes com entregas pendentes</h2></div>${cls.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Cliente</th><th class="num">Aguardando operadora</th><th class="num">Prazo interno vencido</th><th class="num">Justificativa faltante</th></tr></thead><tbody>${cls.map(x => `<tr><td>${esc(x.c.nome)}</td><td class="num">${x.s.aguardando}</td><td class="num">${x.s.vencidas}</td><td class="num">${x.s.faltaJust}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Nenhum cliente com pendências.</p>'}</div>
    <div class="sec"><div class="sec-h"><h2>Histórico de acionamentos</h2></div>${DB.sinAcion.length ? `<ul class="hist">${DB.sinAcion.slice().reverse().map(a => `<li><b>${esc(cli(a.clienteId)?.nome)} · ${esc(nomeContrato(contr(a.contratoId)))}</b> — ${ACION_SIT[a.situacao]} · ${fmtData(a.data)} · ${esc(a.profissional)}: ${esc(a.acao)}${a.hist.map(h => `<div class="l2">${fmtDataHora(h.em)} · ${esc(h.por)}: ${esc(h.texto)}</div>`).join('')}</li>`).join('')}</ul>` : '<p class="muted">Nenhum acionamento registrado.</p>'}</div></div>`;
}
function telaCalendario() {
  const adm = ehAdm(), y = ui.sinCalAno || anoAtual(), ex = DB.config.feriadosExtras.slice().sort((a, b) => a.data.localeCompare(b.data));
  const nac = [...feriadosNacionais(y)].sort();
  return `<div class="panel"><div class="sec" style="border-top:0"><div class="sec-h"><h2>Regras de prazo</h2></div><ul class="hint" style="line-height:1.7;padding-left:18px;margin:0">
    <li><b>Saúde e Odonto:</b> mesmo prazo, aplicado contrato a contrato (decisão de 01/12/2026). Cada contrato tem obrigação, bases, envios, percentual acumulado e break-even próprios; percentuais não são somados nem tirada média entre produtos ou contratos.</li><li><b>Amil:</b> até o dia 10 do mês de referência da entrega prevista; se o dia 10 não for dia útil, até o dia útil seguinte.</li><li><b>Demais operadoras:</b> 7 dias úteis a partir do próximo dia útil após o recebimento de <b>todas</b> as bases; bases parciais não iniciam o prazo.</li>
    <li><b>Justificativa obrigatória:</b> Amil pendente ou entregue após o prazo do dia 10 (ou do dia útil seguinte); demais pendentes ou entregues após o dia 15, ou com prazo de 7 dias úteis descumprido (mesmo antes do dia 15).</li><li>Meta do indicador de prazo: ${sinMeta()}% — <b>proposta, sujeita à validação do piloto</b>.</li></ul>
    <div class="alert alert-info" style="margin-top:12px"><b>Dia 10 da Amil em fim de semana ou feriado:</b> ${(DB.config.amilRegra || 'proximo_util') === 'proximo_util' ? 'o prazo é deslocado para o dia útil seguinte (regra em uso).' : 'o prazo fica no dia 10 corrido.'}
      <div style="margin-top:6px"><label class="check"><input type="radio" name="amil_regra" value="proximo_util" ${(DB.config.amilRegra || 'proximo_util') === 'proximo_util' ? 'checked' : ''} ${adm ? '' : 'disabled'}> Deslocar para o dia útil seguinte</label> <label class="check"><input type="radio" name="amil_regra" value="corrido" ${DB.config.amilRegra === 'corrido' ? 'checked' : ''} ${adm ? '' : 'disabled'}> Dia 10 corrido</label></div>
      ${(DB.config.amilHist || []).length ? `<div class="l2" style="margin-top:4px">${DB.config.amilHist.map(h => `${fmtDataHora(h.em)} · ${esc(h.por)}: ${esc(h.texto)}`).join('<br>')}</div>` : ''}</div></div>
  <div class="sec"><div class="sec-h"><h2>Calendário de dias úteis</h2><div class="fld" style="width:110px"><label for="cal_ano" class="sr">Ano</label><select class="inp" id="cal_ano" data-cal="ano">${opts([y - 1, y, y + 1].map(a => [a, a]), y, null)}</select></div></div>
    <p class="hint" style="margin-bottom:8px">Sábados, domingos, feriados nacionais e as datas adicionais abaixo não contam como dias úteis. O mesmo calendário é usado no pagamento a prestadores.</p>
    <div class="g2c"><div><h3 style="margin-bottom:6px">Feriados nacionais ${y}</h3><ul class="hist">${nac.map(d => `<li>${fmtDataDia(d)}</li>`).join('')}</ul></div>
    <div><h3 style="margin-bottom:6px">Datas adicionais (municipais, pontos facultativos)</h3>${ex.length ? `<ul class="hist">${ex.map(f => `<li>${fmtDataDia(f.data)} — ${esc(f.nome)}${adm ? ` <button class="linkbtn" data-a="cal-rem" data-v="${f.data}">remover</button>` : ''}</li>`).join('')}</ul>` : '<p class="muted">Nenhuma.</p>'}
    ${adm ? `<div style="display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap;margin-top:10px">${fld('cal_data', 'Data', '<input type="date" class="inp" id="cal_data">')}${fld('cal_nome', 'Descrição', '<input class="inp" id="cal_nome" maxlength="60">')}<button class="btn btn-sm btn-p" data-a="cal-add" style="margin-bottom:18px">Adicionar</button></div>` : '<p class="hint">Somente o ADM altera o calendário.</p>'}</div></div></div></div>`;
}
PAGINAS.sinobrig = r => {
  const o = sinO(r.id); if (!o) return semAcesso('Obrigação não encontrada.');
  const s = estadoSin(o), g = pode('sin_gerenciar'), j = pode('sin_justificar'), k = contr(o.contratoId);
  const kv = (t, v) => `<div><dt>${t}</dt><dd>${v || '<span class="muted">—</span>'}</dd></div>`;
  return `<div class="crumb"><a class="btn btn-g btn-sm" href="#sinistralidade">${IC.voltar}Voltar para Sinistralidade</a></div>
  <div class="ah-head"><div><h1 class="pg-t">${o.id} · ${esc(cli(o.clienteId)?.nome)}</h1><p class="ah-sub">Referência ${fmtMesLongo(o.refMes)} · ${esc(nomeContrato(k))} · ${badgeSin(o)}${tagDemo(o)}</p></div>
    <div class="actions">${g ? `<button class="btn" data-a="sn-editar">Editar dados e bases</button><button class="btn btn-p" data-a="sn-envio">Registrar disponibilização</button>` : ''}</div></div>
  ${(E => `<div class="panel sn-topo">${trilhaSin(E, true)}${E.final ? '<div class="alert alert-ok" style="margin-top:10px">Obrigação finalizada: arquivada no histórico do cliente. Continua contando nos indicadores.</div>' : `<p class="hint" style="margin-top:8px">${4 - E.feitas} etapa(s) para finalizar e arquivar.</p>`}</div>`)(etapasSin(o))}
  <div class="panel"><div class="sec" style="border-top:0"><div class="sec-h"><h2>Prazos</h2></div><dl class="kv">
    ${kv('Prazo interno', s.p.data ? `<b>${fmtData(s.p.data)}</b>` : 'Não iniciado')}${kv('Regra aplicada', esc(s.p.regra))}${kv('Marco mensal (justificativa)', `${fmtData(s.marco)} · dia ${s.amil ? 10 : 15}`)}${kv('Primeira disponibilização válida', s.e ? `${fmtData(s.e.data)} · ${CANAIS_SIN[s.e.canal]}${s.antecipado ? ' · <b>antecipada</b>' : ''}` : '')}</dl>
    <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap">${s.atrasoInterno ? `<span class="badge st-pendente">Atraso do prazo interno</span>` : s.p.data ? '<span class="badge st-realizada">Prazo interno cumprido ou em curso</span>' : ''}${s.passouMarco ? `<span class="badge st-pendente">Ultrapassou o marco do dia ${s.amil ? 10 : 15}</span>` : ''}${s.antecipado ? '<span class="badge st-info nodot">Envio antecipado: conta no mês de referência</span>' : ''}</div>
    ${s.k === 'aguardando' ? '<p class="hint" style="margin-top:8px">Aguardando operadora: fora da medição do prazo interno e visível no impacto operacional.</p>' : ''}
    ${s.passouMarco && !s.atrasoInterno && s.p.data && !s.amil ? '<p class="hint" style="margin-top:8px">Passar do dia 15 exige justificativa, mas não é atraso interno enquanto os 7 dias úteis estiverem em curso ou tiverem sido cumpridos.</p>' : ''}</div>
  <div class="sec"><div class="sec-h"><h2>Dados</h2></div><dl class="kv">
    ${kv('Cliente', esc(cli(o.clienteId)?.nome))}${kv('Unidade', esc(uni(o.unidadeId)?.nome || ''))}${kv('Operadora/contrato', esc(nomeContrato(k)))}${kv('Competência dos dados', o.competencia ? fmtMesLongo(o.competencia) : '')}
    ${kv('Mês de referência da entrega', fmtMesLongo(o.refMes))}${kv('Situação das bases', BASES_SIN[o.bases])}${kv('Recebimento completo das bases', o.dataBasesCompletas ? fmtData(o.dataBasesCompletas) : '')}${kv('Sinistralidade acumulada', o.sinistralidade != null ? fmtPctV(o.sinistralidade) : '')}
    ${kv('Período do acumulado', o.acumDe ? `${fmtMes(o.acumDe)} a ${fmtMes(o.acumAte || o.acumDe)}` : '')}${kv('Break-even do contrato', o.breakEven != null ? fmtPctV(o.breakEven) + (k && k.breakEven !== o.breakEven ? `<div class="l2">cadastro atual: ${k.breakEven != null ? fmtPctV(k.breakEven) : '—'} (referência da obrigação preservada)</div>` : '') : '<span class="badge st-pendente">Não cadastrado — revisar</span>')}${kv('Observações', esc(o.obs))}</dl></div>
  <div class="sec"><div class="sec-h"><h2>Disponibilizações</h2></div>${o.envios.length ? `<ul class="hist">${o.envios.slice().sort((a, b) => a.data.localeCompare(b.data)).map((e, i) => `<li><b>${CANAIS_SIN[e.canal]}</b> — ${fmtData(e.data)}${s.e && e === s.e ? ' <span class="tag">primeira válida (usada no indicador)</span>' : ' <span class="tag">preservada no histórico</span>'}<div class="l2">Registrado por ${esc(e.por)} em ${fmtDataHora(e.em)}</div></li>`).join('')}</ul>` : '<p class="muted">Nenhuma disponibilização registrada.</p>'}</div>
  <div class="sec"><div class="sec-h"><h2>Sinistro Linear (material complementar)</h2>${g && s.linearExig ? '<button class="btn btn-sm" data-a="sn-linear">Registrar</button>' : ''}</div>
    ${s.beFalta ? '<div class="alert alert-warn">Break-even não cadastrado para este contrato: revisar antes de avaliar o Sinistro Linear. Nenhum valor universal é presumido.</div>' : s.linearExig ? `<p>Sinistralidade ${fmtPctV(o.sinistralidade)} acima do break-even ${fmtPctV(o.breakEven)}. <b>Sinistro Linear enviado junto?</b> ${o.linear?.enviado === true ? `Sim, em ${fmtData(o.linear.data)}` : o.linear?.enviado === false ? '<span class="badge st-pendente">Não enviado</span>' : '<span class="badge st-pendente">Não informado</span>'}</p><p class="hint">Não conta como segunda entrega de sinistralidade.</p>` : '<p class="muted">Não exigido: sinistralidade não informada ou dentro do break-even.</p>'}</div>
  <div class="sec"><div class="sec-h"><h2>Justificativa</h2>${j && s.justObrig ? `<button class="btn btn-sm ${o.justificativa ? '' : 'btn-p'}" data-a="sn-just">${o.justificativa ? 'Alterar justificativa' : 'Registrar justificativa'}</button>` : ''}</div>
    ${s.justObrig ? `<p>Obrigatória: ${s.motivos.map(esc).join('; ')}.</p>${o.justificativa ? `<div class="alert alert-info" style="margin-top:6px"><b>${JUST_SIN[o.justificativa.motivo]}</b>: ${esc(o.justificativa.detalhe)}<div class="l2">${esc(o.justificativa.por)} · ${fmtDataHora(o.justificativa.em)}</div></div><p class="hint">A justificativa não transforma atraso em cumprimento.</p>` : '<span class="badge st-pendente">Justificativa faltante</span>'}`
      : '<p class="muted">Não exigida para esta obrigação.</p>'}${o.justHist.length > 1 ? `<details style="margin-top:6px"><summary>Versões anteriores (${o.justHist.length - 1})</summary><ul class="hist">${o.justHist.slice(0, -1).reverse().map(x => `<li>${JUST_SIN[x.motivo]}: ${esc(x.detalhe)}<div class="l2">${esc(x.por)} · ${fmtDataHora(x.em)}</div></li>`).join('')}</ul></details>` : ''}</div>
  <div class="sec"><div class="sec-h"><h2>Histórico</h2></div><ul class="hist">${o.hist.slice().reverse().map(h => `<li><b>${esc(h.tipo)}</b> — ${esc(h.texto)}<div class="l2">${fmtDataHora(h.em)} · ${esc(h.por)}</div></li>`).join('')}</ul></div></div>`;
};
const snAtual = () => sinO(rotaAtual().id);
function modalEditarSin(o) {
  modalForm(`Dados e bases · ${o.id}`, fld('sn_comp', 'Competência dos dados', `<input type="month" class="inp" id="sn_comp" value="${o.competencia}">`, { cls: 'c6' }) +
    fld('sn_uni', 'Unidade (quando aplicável)', `<select class="inp" id="sn_uni">${opts(DB.unidades.filter(u => u.clienteId === o.clienteId).map(u => [u.id, u.nome]), o.unidadeId, 'Não se aplica')}</select>`, { cls: 'c6' }) +
    `<p class="full hint">Bases: ${BASES_SIN[o.bases]}${o.dataBasesCompletas ? ' em ' + fmtData(o.dataBasesCompletas) : ''}. O recebimento é registrado base a base em "Atualizar bases".</p>` +
    fld('sn_sin', 'Sinistralidade acumulada (%)', `<input class="inp num" id="sn_sin" inputmode="decimal" value="${o.sinistralidade != null ? String(o.sinistralidade).replace('.', ',') : ''}">`, { cls: 'c6' }) +
    fld('sn_be', 'Break-even usado (%)', `<input class="inp num" id="sn_be" inputmode="decimal" value="${o.breakEven != null ? String(o.breakEven).replace('.', ',') : ''}">`, { cls: 'c6', hint: 'Copiado do contrato na criação; alterações ficam no histórico.' }) +
    fld('sn_de', 'Acumulado de', `<input type="month" class="inp" id="sn_de" value="${o.acumDe}">`, { cls: 'c6' }) + fld('sn_ate', 'até', `<input type="month" class="inp" id="sn_ate" value="${o.acumAte}">`, { cls: 'c6' }) +
    fld('sn_obs', 'Observações', `<textarea class="inp" id="sn_obs" maxlength="500">${esc(o.obs)}</textarea>`, { cls: 'full' }), () => {
    const e = {}, d = { competencia: mv('sn_comp'), unidadeId: mv('sn_uni'), acumDe: mv('sn_de'), acumAte: mv('sn_ate'), obs: mv('sn_obs') };
    const sv = mv('sn_sin'), bv = mv('sn_be'); d.sinistralidade = sv ? parseValor(sv) : null; d.breakEven = bv ? parseValor(bv) : null;
    if (sv && (isNaN(d.sinistralidade) || d.sinistralidade < 0 || d.sinistralidade > 1000)) e.sn_sin = 'Percentual inválido.'; if (bv && (isNaN(d.breakEven) || d.breakEven <= 0 || d.breakEven > 200)) e.sn_be = 'Percentual inválido.';
    if (d.acumDe && d.acumAte && d.acumAte < d.acumDe) e.sn_ate = 'Final anterior ao início.';
    const dupC = d.competencia && DB.sinObrig.find(x => x !== o && !x.retirada && x.contratoId === o.contratoId && x.competencia === d.competencia); if (dupC) e.sn_comp = `Esta competência já está na obrigação ${dupC.id} (referência ${fmtMes(dupC.refMes)}). Um relatório por cliente, contrato e competência.`;
    if (mostrarErros(e, $('#modalRoot'))) return false;
    const mud = Object.keys(d).filter(k => String(o[k] ?? '') !== String(d[k] ?? ''));
    if (mud.length) { histSin(o, 'Edição', mud.map(k => `${k}: ${o[k] ?? '—'} → ${d[k] ?? '—'}`).join('; ')); Object.assign(o, d); }
    toast('Obrigação atualizada.'); return true;
  });
}
function modalEnvio(o) {
  modalForm(`Registrar disponibilização · ${o.id}`, `<p class="full hint">Referência atendida: <b>${fmtMesLongo(o.refMes)}</b> · ${esc(nomeContrato(contr(o.contratoId)))}. Para várias disponibilizações, vale a primeira válida; as demais ficam no histórico.</p>
    ${fld('ev_canal', 'Canal', `<select class="inp" id="ev_canal">${opts(Object.entries(CANAIS_SIN), '')}</select>`, { req: 1, cls: 'c6' })}${fld('ev_data', 'Data real', `<input type="date" class="inp" id="ev_data" max="${hojeSP()}">`, { req: 1, cls: 'c6' })}
    ${o.competencia ? '' : fld('ev_comp', 'Competência dos dados enviados', `<input type="month" class="inp" id="ev_comp">`, { req: 1, cls: 'c6' })}
    <div class="full" id="evAnt" hidden><label class="check"><input type="checkbox" id="ev_conf"> Confirmo que este envio, anterior ao mês de referência, atende a obrigação de ${fmtMesLongo(o.refMes).toLowerCase()} (envio antecipado)</label><div class="err-msg" id="err_ev_conf"></div></div>`, () => {
    const c = mv('ev_canal'), d = mv('ev_data'), e = {};
    if (!c) e.ev_canal = 'Selecione o canal.'; if (!d) e.ev_data = 'Informe a data.'; else if (d > hojeSP()) e.ev_data = 'Data futura.';
    if (!o.competencia && !mv('ev_comp')) e.ev_comp = 'Informe a competência.';
    const dupE = !o.competencia && mv('ev_comp') && DB.sinObrig.find(x => x !== o && !x.retirada && x.contratoId === o.contratoId && x.competencia === mv('ev_comp')); if (dupE) e.ev_comp = `Competência já registrada na obrigação ${dupE.id}.`;
    if (d && d < o.refMes + '-01' && !$('#ev_conf').checked) { $('#evAnt').hidden = false; e.ev_conf = 'Confirme o vínculo do envio antecipado.'; }
    if (mostrarErros(e, $('#modalRoot'))) return false;
    if (!o.competencia) o.competencia = mv('ev_comp');
    const antes = primeiroEnvio(o);
    o.envios.push({ id: 'E' + (o.envios.length + 1), canal: c, data: d, em: new Date().toISOString(), por: usr().nome });
    histSin(o, 'Disponibilização', `${CANAIS_SIN[c]} em ${fmtData(d)}${d < o.refMes + '-01' ? ' (antecipada)' : ''}.${antes && antes.data <= d ? ' Já havia disponibilização anterior; a primeira continua valendo.' : ''}`);
    toast('Disponibilização registrada.'); return true;
  });
}
function modalJust(o) {
  const x = o.justificativa || {};
  modalForm(`Justificativa · ${o.id}`, `<p class="full hint">${estadoSin(o).motivos.map(esc).join('; ')}.</p>${fld('js_mot', 'Motivo', `<select class="inp" id="js_mot">${opts(Object.entries(JUST_SIN), x.motivo)}</select>`, { req: 1, cls: 'c6' })}
    ${fld('js_det', 'Detalhamento', `<textarea class="inp" id="js_det" maxlength="500">${esc(x.detalhe || '')}</textarea>`, { req: 1, cls: 'full' })}`, () => {
    const e = {}; if (!mv('js_mot')) e.js_mot = 'Selecione o motivo.'; if (mv('js_det').length < 10) e.js_det = 'Detalhe (mínimo de 10 caracteres).'; if (mostrarErros(e, $('#modalRoot'))) return false;
    o.justificativa = { motivo: mv('js_mot'), detalhe: mv('js_det'), em: new Date().toISOString(), por: usr().nome }; o.justHist.push({ ...o.justificativa });
    histSin(o, 'Justificativa', `${JUST_SIN[o.justificativa.motivo]}: ${o.justificativa.detalhe}`); toast('Justificativa registrada.'); return true;
  });
}
function modalAcion(contratoId, refs, id) {
  const k = contr(contratoId), a = id ? DB.sinAcion.find(x => x.id === id) : null, x = a || { data: hojeSP(), profissional: cli(k.clienteId)?.relacionamento?.nome || '', acao: '', prazoRetorno: '', situacao: 'aberto' };
  modalForm(`Acionamento do Relacionamento · ${esc(cli(k.clienteId).nome)}`, `<p class="full hint">${esc(nomeContrato(k))} · referências pendentes: ${refs.split(',').map(fmtMes).join(', ')}. O acionamento não regulariza as entregas.</p>
    ${fld('ac_data', 'Data', `<input type="date" class="inp" id="ac_data" value="${x.data}">`, { req: 1, cls: 'c6' })}${fld('ac_prof', 'Profissional acionado', `<input class="inp" id="ac_prof" value="${esc(x.profissional)}" maxlength="80">`, { req: 1, cls: 'c6' })}
    ${fld('ac_acao', 'Ação solicitada', `<textarea class="inp" id="ac_acao" maxlength="300">${esc(x.acao)}</textarea>`, { req: 1, cls: 'full' })}${fld('ac_ret', 'Prazo de retorno', `<input type="date" class="inp" id="ac_ret" value="${x.prazoRetorno}">`, { req: 1, cls: 'c6' })}
    ${fld('ac_sit', 'Situação', `<select class="inp" id="ac_sit">${opts(Object.entries(ACION_SIT), x.situacao, null)}</select>`, { cls: 'c6' })}${fld('ac_prov', 'Providência / atualização', `<input class="inp" id="ac_prov" maxlength="300">`, { cls: 'full' })}`, () => {
    const d = { data: mv('ac_data'), profissional: mv('ac_prof'), acao: mv('ac_acao'), prazoRetorno: mv('ac_ret'), situacao: mv('ac_sit') }, e = {};
    if (!d.data) e.ac_data = 'Informe a data.'; if (!d.profissional) e.ac_prof = 'Informe o profissional.'; if (d.acao.length < 5) e.ac_acao = 'Descreva a ação.'; if (!d.prazoRetorno) e.ac_ret = 'Informe o prazo.'; if (mostrarErros(e, $('#modalRoot'))) return false;
    const txt = mv('ac_prov');
    if (a) { Object.assign(a, d); a.hist.push({ em: new Date().toISOString(), por: usr().nome, texto: `Atualizado: ${ACION_SIT[d.situacao]}${txt ? ' — ' + txt : ''}` }); }
    else DB.sinAcion.push({ id: 'AC-' + Date.now().toString(36), clienteId: k.clienteId, contratoId, refs: refs.split(','), ...d, hist: [{ em: new Date().toISOString(), por: usr().nome, texto: 'Acionamento registrado' + (txt ? ': ' + txt : '.') }] });
    toast('Acionamento registrado.'); return true;
  });
}
function modalNovaObrig() {
  const ks = DB.contratos.filter(k => cli(k.clienteId)?.modulos?.sinistro && k.ativo !== false && k.sinistro === true);
  modalForm('Nova obrigação', fld('no_k', 'Cliente / operadora / contrato', `<select class="inp" id="no_k">${opts(ks.map(k => [k.id, `${cli(k.clienteId).nome} — ${nomeContrato(k)}`]), '')}</select>`, { req: 1, cls: 'full' }) +
    fld('no_ref', 'Mês de referência da entrega prevista', `<input type="month" class="inp" id="no_ref">`, { req: 1, cls: 'c6' }) + fld('no_comp', 'Competência dos dados', `<input type="month" class="inp" id="no_comp">`, { cls: 'c6' }), () => {
    const k = mv('no_k'), m = mv('no_ref'), e = {}; if (!k) e.no_k = 'Selecione.'; if (!m) e.no_ref = 'Informe o mês.';
    if (k && m && DB.sinObrig.some(o => o.contratoId === k && o.refMes === m)) e.no_ref = 'Já existe obrigação deste contrato para esta referência.';
    if (mostrarErros(e, $('#modalRoot'))) return false;
    const o = novaObrig({ contratoId: k, refMes: m, competencia: mv('no_comp') }); histSin(o, 'Cadastro', 'Obrigação incluída manualmente.'); DB.sinObrig.push(o); setTimeout(() => ir('sin-' + o.id)); return true;
  });
}
Object.assign(acoesClique, {
  'sn-tab': el => { ui.sin.tab = el.dataset.v; render(); },
  'sn-limpar': () => { ui.sin = { ...sinPadrao(), tab: ui.sin.tab, modo: ui.sin.modo }; render(); },
  'sn-abrir': (el, ev) => { if (ev.target.closest('a')) return; ir('sin-' + el.dataset.id); },
  'sn-nova': () => modalNovaObrig(),
  'sn-gerar': () => modalForm('Gerar obrigações do mês', fld('gm_mes', 'Mês de referência', `<input type="month" class="inp" id="gm_mes" value="${addMesYM(hojeSP().slice(0, 7), 1)}">`, { req: 1, cls: 'c6', hint: 'Uma obrigação por contrato ativo de cliente com Sinistralidade ativa. Não duplica as existentes.' }), () => { const m = mv('gm_mes'); if (!m) { mostrarErros({ gm_mes: 'Informe o mês.' }, $('#modalRoot')); return false; } const r = gerarObrigMes(m); toast(`${r.n} obrigações criadas; ${r.ja} já existiam.`); return true; }),
  'sn-editar': () => modalEditarSin(snAtual()),
  'sn-envio': () => modalEnvio(snAtual()),
  'sn-just': () => modalJust(snAtual()),
  'sn-linear': () => { const o = snAtual(); modalForm('Sinistro Linear', `<div class="fld full"><span class="lbl">Sinistro Linear enviado junto?</span>${radiosSN('ln_env', o.linear?.enviado)}</div>${fld('ln_data', 'Data do envio', `<input type="date" class="inp" id="ln_data" value="${o.linear?.data || ''}">`, { cls: 'c6' })}`, () => {
    const v = $('input[name=ln_env]:checked')?.value; if (!v) { toast('Responda Sim ou Não.', 'warn'); return false; } if (v === 'sim' && !mv('ln_data')) { mostrarErros({ ln_data: 'Informe a data.' }, $('#modalRoot')); return false; }
    o.linear = { enviado: v === 'sim', data: v === 'sim' ? mv('ln_data') : '' }; histSin(o, 'Sinistro Linear', v === 'sim' ? `Enviado em ${fmtData(o.linear.data)}.` : 'Não enviado.'); return true; }); },
  'sn-acion': el => modalAcion(el.dataset.k, el.dataset.refs, el.dataset.id),
  'cal-add': () => { const d = $('#cal_data').value, n = $('#cal_nome').value.trim(); if (!d || !n) return toast('Informe data e descrição.', 'warn'); if (DB.config.feriadosExtras.some(f => f.data === d)) return toast('Data já cadastrada.', 'warn'); DB.config.feriadosExtras.push({ data: d, nome: n, em: new Date().toISOString(), por: usr().nome }); salvar(); render(); toast('Data incluída no calendário.'); },
  'cal-rem': el => { DB.config.feriadosExtras = DB.config.feriadosExtras.filter(f => f.data !== el.dataset.v); salvar(); render(); },
});
document.addEventListener('change', ev => {
  const t = ev.target;
  if (t.dataset.sn && ui.sin && t.dataset.sn !== 'q') { ui.sin[t.dataset.sn] = t.value; const id = t.id; render(); $('#' + id)?.focus(); }
  if (t.dataset.cal === 'ano') { ui.sinCalAno = +t.value; render(); }
  if (t.name === 'amil_regra' && ehAdm()) { DB.config.amilRegra = t.value; DB.config.amilHist = [...(DB.config.amilHist || []), { em: new Date().toISOString(), por: usr().nome, texto: t.value === 'proximo_util' ? 'Prazo da Amil passa a deslocar para o dia útil seguinte.' : 'Prazo da Amil volta ao dia 10 corrido.' }]; salvar(); render(); toast('Regra do prazo da Amil atualizada; situações recalculadas.'); }
  if (t.id === 'ev_data') { const o = snAtual(); if (o && $('#evAnt')) $('#evAnt').hidden = !(t.value && t.value < o.refMes + '-01'); }
});
document.addEventListener('input', ev => { const t = ev.target; if (t.id === 'snf_q' && ui.sin) { ui.sin.q = t.value; clearTimeout(tBusca); tBusca = setTimeout(() => { const p = t.selectionStart; render(); const n = $('#snf_q'); if (n) { n.focus(); n.setSelectionRange(p, p); } }, 250); } });
/* ---- src/15_indic.js ---- */
/* ===================== Indicadores integrados (página única: Estratégicos + Operacionais) ===================== */
function indGPadrao() { const h = hojeSP(); return { mesDe: h.slice(0, 4) + '-01', mesAte: h.slice(0, 7), clienteId: '', unidadeId: '', curva: '', operadoraId: '' }; }
const fAcoes = f => ({ mesDe: f.mesDe, mesAte: f.mesAte, clienteId: f.clienteId, unidadeId: f.unidadeId, vinculo: f.curva ? 'Consultoria' : '', tipoCliente: f.curva, modalidade: '', categoriaId: '', tipoAcaoId: '', prof: '' });
const naoAplic = (f, ks) => ks.filter(k => f[k]).map(k => ({ operadoraId: 'Operadora', unidadeId: 'Unidade', curva: 'Curva' })[k]);
const avisoNA = (f, ks) => { const n = naoAplic(f, ks); return n.length ? `<span class="na-chip" title="Este bloco não usa este filtro">Não se aplica: ${n.join(', ')}</span>` : ''; };
/* Taxa de cancelamento por iniciativa do cliente: canceladas pelo cliente ÷ ações do período que chegaram a ser agendadas. */
function chegouAgendar(a) { if (a.status === 'realizada' || a.status === 'agendada') return true; if (a.status !== 'cancelada') return false; const ant = a.cancelamento?.statusAnterior; return ant ? ant === 'agendada' : true; }
function calcCancelCliente(f) {
  const L = DB.acoes.filter(a => { const d = (a.cancelamento?.dataPrevista || a.data).slice(0, 7); if (f.mesDe && d < f.mesDe) return false; if (f.mesAte && d > f.mesAte) return false; if (f.clienteId && a.clienteId !== f.clienteId) return false; if (f.unidadeId && a.unidadeId !== f.unidadeId) return false; if (f.curva && !(a.vinculo === 'Consultoria' && a.tipoCliente === f.curva)) return false; return chegouAgendar(a); });
  const canc = L.filter(a => a.status === 'cancelada');
  return { base: L, cliente: canc.filter(a => a.cancelamento?.solicitante === 'cliente'), naoClass: canc.filter(a => !a.cancelamento?.solicitante), canc };
}
function mesesDoFiltro(f) { return mesesEntre(f.mesDe || hojeSP().slice(0, 4) + '-01', f.mesAte || hojeSP().slice(0, 7)).slice(-12); }
function sparkline(vals, meta, fmt) {
  const W = 220, H = 46, P = 4, v = vals.map(x => x.v), ok = v.filter(x => x != null); if (!ok.length) return '<div class="spark-vazio">Sem pontos no período</div>';
  const lo = Math.min(...ok, meta ?? Infinity), hi = Math.max(...ok, meta ?? -Infinity), rg = hi - lo || 1;
  const x = i => P + (W - 2 * P) * (vals.length === 1 ? 0.5 : i / (vals.length - 1)), y = t => H - P - (H - 2 * P) * ((t - lo) / rg);
  let d = '', ab = false; v.forEach((t, i) => { if (t == null) { ab = false; return; } d += `${ab ? 'L' : 'M'}${x(i).toFixed(1)} ${y(t).toFixed(1)}`; ab = true; });
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução mensal: ${vals.map(z => `${fmtMes(z.m)} ${z.v == null ? 'sem dado' : fmt(z.v)}`).join('; ')}">${meta != null ? `<line x1="0" x2="${W}" y1="${y(meta)}" y2="${y(meta)}" stroke="#b23b3b" stroke-dasharray="4 3" stroke-width="1"/>` : ''}<path d="${d}" fill="none" stroke="#173F70" stroke-width="2"/>${v.map((t, i) => t == null ? '' : `<circle cx="${x(i)}" cy="${y(t)}" r="2.6" fill="#173F70"><title>${fmtMes(vals[i].m)}: ${fmt(t)}</title></circle>`).join('')}</svg>
    <div class="spark-x"><span>${fmtMes(vals[0].m)}</span><span>${fmtMes(vals[vals.length - 1].m)}</span></div>`;
}
const fmtNota = v => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtP = v => fmtPctV(v);
function indicadoresEstrategicos(f) {
  const ms = mesesDoFiltro(f), r = [], meses = fn => ms.map(m => ({ m, v: fn({ ...f, mesDe: m, mesAte: m }) }));
  if (pode('csat_ver')) { const c = calcCsat({ ...fAcoes(f), publico: 'rh' }), meta = csatMeta();
    r.push({ k: 'csatAcoes', t: 'CSAT Ações de Saúde — RH', v: c.media == null ? 'Sem avaliações' : fmtNota(c.media), base: `${c.n} notas válidas de RH · ${c.avaliadas} ações avaliadas`, meta: `${fmtNota(meta)} / 5`, st: c.media == null ? null : c.media >= meta - 1e-9, evo: meses(g => calcCsat({ ...fAcoes(g), publico: 'rh' }).media), metaN: meta, fmt: fmtNota, na: avisoNA(f, ['operadoraId']) }); }
  if (pode('ind_comites')) {
    const c = calcCsatComites(f), meta = csatComiteMeta();
    r.push({ k: 'csatCom', t: 'CSAT Comitês apresentados', v: c.media == null ? 'Sem avaliações' : fmtNota(c.media), base: `${c.avaliados.length} de ${c.apresentados} comitês apresentados avaliados · média das médias`, meta: `${fmtNota(meta)} / 5 (2027)`, st: c.media == null ? null : c.media >= meta - 1e-9, evo: meses(g => calcCsatComites(g).media), metaN: meta, fmt: fmtNota });
    const k = calcComites(f);
    r.push({ k: 'cumprimento', t: 'Cumprimento dos Comitês — Mast', v: k.cumprimento == null ? SEM_BASE : fmtP(k.cumprimento), base: `${k.entregues} entregues de ${k.denom} elegíveis (${k.previstos} previstos − ${k.excl.length} impedidos pela operadora)${k.parcial ? ' · <b>parcial: período em andamento</b>' : ''}`, meta: 'Não definida', st: null, evo: meses(g => calcComites(g).cumprimento), fmt: fmtP });
    r.push({ k: 'impacto', t: 'Impacto das operadoras nos Comitês', v: k.impacto == null ? SEM_BASE : fmtP(k.impacto), base: `${k.excl.length} de ${k.previstos} previstos excluídos por falha justificada da operadora`, meta: 'Não definida', st: null, evo: meses(g => calcComites(g).impacto), fmt: fmtP });
  }
  if (pode('ind_sinistro')) {
    const s = calcSin(f), meta = sinMeta();
    r.push({ k: 'sinPrazo', t: 'Relatórios de Sinistralidade no prazo', v: s.pct == null ? SEM_BASE : fmtP(s.pct), base: `${s.noPrazo.length} de ${s.medidos.length} medidos · ${s.emAberto.length} em aberto e ${s.aguardando.length} aguardando operadora fora da medição`, meta: `${meta}% (proposta, sujeita ao piloto)`, st: s.pct == null ? null : s.pct >= meta - 1e-9, evo: meses(g => calcSin(g).pct), metaN: meta, fmt: fmtP, na: avisoNA(f, f.unidadeId ? ['unidadeId'].filter(() => !DB.sinObrig.some(o => o.unidadeId)) : []) });
    const sq = seqFiltradas(f), cls = [...new Set(sq.map(x => x.clienteId))];
    r.push({ k: 'recorrentes', t: 'Clientes com 3 meses consecutivos pendentes', v: String(cls.length), base: `${sq.length} sequência(s) · acionamento: ${sq.filter(x => x.acionamento).length} registrado(s), ${sq.filter(x => !x.acionamento).length} faltante(s)${sq.some(x => x.acionamento?.situacao === 'concluido') ? `, ${sq.filter(x => x.acionamento?.situacao === 'concluido').length} concluído(s)` : ''}`, meta: 'Não definida', st: null, evo: null, fmt: String });
  }
  return r;
}
function seqFiltradas(f) { return sequenciasPendentes(f).filter(x => (!f.clienteId || x.clienteId === f.clienteId) && (!f.curva || curvaCli(cli(x.clienteId)) === f.curva) && (!f.operadoraId || contr(x.contratoId)?.operadoraId === f.operadoraId) && x.refs.some(m => (!f.mesDe || m >= f.mesDe) && (!f.mesAte || m <= f.mesAte))); }
function cardEstr(x) {
  return `<article class="ie-card"><div class="ie-h"><h3>${x.t}</h3>${x.na || ''}</div>
    <div class="ie-v">${x.v}${x.st === true ? ' <span class="badge st-realizada">Na meta</span>' : x.st === false ? ' <span class="badge meta-abaixo">Abaixo da meta</span>' : ''}</div>
    <p class="ie-b">${x.base}</p><p class="ie-m">Meta: <b>${x.meta}</b></p>
    ${x.evo ? `<div class="ie-evo">${sparkline(x.evo, x.metaN, x.fmt)}</div>` : ''}
    <div class="ie-a"><button class="btn btn-sm" data-a="ind-reg" data-k="${x.k}">Ver registros</button><button class="btn btn-sm btn-g" data-a="ind-ficha" data-k="${x.k}">Ficha técnica</button></div></article>`;
}
function tabelaDist(t, L) { const tot = L.reduce((s, x) => s + x[1], 0); return `<div><h4>${t}</h4><table class="tbl tbl-c"><tbody>${L.filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(([n, v]) => `<tr><td>${esc(n)}</td><td class="num">${v}</td><td class="num muted">${fmtPct(v, tot)}</td></tr>`).join('') || '<tr><td class="muted">Sem dados</td></tr>'}</tbody></table></div>`; }
const kpi = (l, v, s) => `<div class="ok-k"><span>${l}</span><b>${v}</b>${s ? `<small>${s}</small>` : ''}</div>`;
function blocoOperAcoes(f) {
  const fa = fAcoes(f), L = filtrarInd(fa), st = k => L.filter(a => a.status === k);
  const real = st('realizada'), part = real.reduce((s, a) => s + (Number(a.realizacao?.participantes) || 0), 0), cc = calcCancelCliente(f);
  const fin = pode('ind_financeiros'), cob = real.reduce((s, a) => s + (Number(a.realizacao?.valorCobrado) || 0), 0), gas = real.reduce((s, a) => s + (gastoTotal(a.realizacao) || 0), 0);
  return `<details class="io" open><summary><h3>Ações de Saúde</h3>${avisoNA(f, ['operadoraId'])}</summary>
    <div class="ok-row">${kpi('Planejadas (precificação/aprovação)', st('precificacao').length + st('aprovacao').length)}${kpi('Agendadas', st('agendada').length)}${kpi('Realizadas', real.length)}${kpi('Canceladas', st('cancelada').length)}${kpi('Participações', fmtNum(part), 'soma de participantes, não pessoas únicas')}${kpi('Clientes atendidos', new Set(real.map(a => a.clienteId)).size)}${kpi('Unidades atendidas', new Set(real.map(a => a.unidadeId)).size)}
      ${kpi('Cancelamento pelo cliente', cc.base.length ? `${cc.cliente.length} de ${cc.base.length} ações — ${fmtPctV(razao(cc.cliente.length, cc.base.length))}` : SEM_BASE, cc.naoClass.length ? `${cc.naoClass.length} cancelamento(s) antigo(s) não classificado(s)` : 'base: ações que chegaram a ser agendadas')}
      ${fin ? kpi('Valor cobrado', fmtMoeda(cob), 'ações realizadas') + kpi('Gastos', fmtMoeda(gas), 'ações realizadas') : ''}</div>
    <div class="dist3">${tabelaDist('Por categoria', DB.categorias.map(k => [k.nome, L.filter(a => a.categoriaId === k.id).length]))}${tabelaDist('Por modalidade', Object.entries(MODALIDADES).map(([k, t]) => [t, L.filter(a => a.modalidade === k).length]))}${tabelaDist('Por profissional', DB.profissionais.map(p => [p.nome, L.filter(a => a.profissionais.includes(p.id)).length]))}</div>
    <p class="hint">Volume comprova produção; não é taxa de ocupação da equipe (não há horas disponíveis e trabalhadas registradas). Realizadas contam pela data efetiva; as demais pela data programada.</p></details>`;
}
function blocoOperComites(f) {
  const k = calcComites(f), pr = producaoComites(f), anos = [...new Set(mesesDoFiltro(f).map(m => +m.slice(0, 4)))];
  const meta = anos.map(a => ({ a, ...metaAnualComites(a, f) }));
  const enc = []; k.L.forEach(cm => cm.encaminhamentos.forEach(e => { if (e.status !== 'concluido') enc.push(e); }));
  return `<details class="io" open><summary><h3>Comitês</h3></summary>
    <div class="ok-row">${kpi('Meta anual', meta.map(x => x.a < REGRA_COMITE.inicio ? `${x.a}: sem regra` : `${x.a}: ${x.total}`).join(' · '), meta.some(x => x.a >= REGRA_COMITE.inicio) ? 'soma das metas dos clientes planejados' : 'regras válidas a partir de 2027')}${kpi('Previstos no período', k.previstos, 'mês de referência do planejamento')}${kpi('Agendados', k.abertos.filter(c => c.andamento === 'agendado').length)}${kpi('Apresentados', k.ap.length)}${kpi('Entregues por e-mail', k.em.length)}${kpi('Falhas Mast', k.mast.length)}${kpi('Impedimentos por operadora', k.excl.length, k.opInc.length ? `${k.opInc.length} com justificativa incompleta (seguem no denominador)` : '')}${kpi('Em aberto', k.abertos.length, `${k.abertosVencidos.length} com mês encerrado`)}
      ${kpi('Encaminhamentos pendentes', enc.length)}${kpi('Encaminhamentos vencidos', enc.filter(e => e.prazo && e.prazo < hojeSP()).length)}${kpi('Produção pela data efetiva', `${pr.ap} apresentações · ${pr.em} e-mails`)}</div>
    ${f.operadoraId ? '<p class="hint">Filtro de operadora: comitês com várias operadoras aparecem no detalhamento de cada uma; somas por operadora podem ter sobreposição. No total, cada comitê conta uma vez.</p>' : ''}</details>`;
}
function blocoOperSin(f) {
  const s = calcSin(f);
  return `<details class="io" open><summary><h3>Sinistralidade</h3></summary>
    <div class="ok-row">${kpi('Obrigações previstas', s.previstas)}${kpi('Bases completas recebidas', s.basesCompletas)}${kpi('Entregas realizadas', s.entregues.length)}${kpi('Antecipadas', s.antecipadas.length)}${kpi('Pendentes', s.pendentes.length)}${kpi('Atrasadas', s.atrasadas.length + s.vencidas.length, `${s.vencidas.length} vencidas sem entrega`)}${kpi('Aguardando operadora', s.aguardando.length)}${kpi('Canais', `Mast Digital ${s.canais.mast_digital} · E-mail ${s.canais.email}`, 'disponibilizações registradas')}${kpi('Sinistros Lineares enviados', s.lineares)}</div></details>`;
}
function blocoOperAval(f) {
  const fa = fAcoes(f), rh = calcCsat({ ...fa, publico: 'rh' }), es = calcCsat({ ...fa, publico: 'esp' }), cm = calcCsatComites(f);
  const linha = (t, c) => `<tr><td>${t}</td><td class="num">${c.base}</td><td class="num">${c.respondidas}${c.base ? ` (${fmtPct2(c.respondidas, c.base)})` : ''}</td><td class="num">${c.n}</td><td class="num">${c.media == null ? '—' : fmtNota(c.media)}</td><td class="small">${c.dist.map((v, i) => `${i + 1}: ${v}`).join(' · ')}</td></tr>`;
  return `<details class="io" open><summary><h3>Avaliações</h3>${avisoNA(f, ['operadoraId'])}</summary>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Pesquisa</th><th class="num">Ações com envio/disponibilização</th><th class="num">Com retorno</th><th class="num">Respostas válidas</th><th class="num">Média</th><th>Distribuição de notas</th></tr></thead><tbody>
    ${linha('Ações — RH', rh)}${linha('Ações — Espectadores', es)}
    <tr><td>Comitês (conteúdo e clareza)</td><td class="num">${cm.apresentados} apresentados</td><td class="num">${cm.avaliados.length}</td><td class="num">${cm.avaliados.reduce((s, x) => s + x.r.n, 0)} notas</td><td class="num">${cm.media == null ? '—' : fmtNota(cm.media)}</td><td class="small">média das médias por comitê</td></tr></tbody></table></div>
    <p class="hint">As médias de Ações (RH), espectadores e Comitês são calculadas separadamente e não se misturam.</p></details>`;
}
function paginaPainelInd() {
  if (!ui.indG) ui.indG = indGPadrao();
  const f = ui.indG, us = DB.unidades.filter(u => !f.clienteId || u.clienteId === f.clienteId);
  const oper = [pode('ind_operacionais') && blocoOperAcoes(f), pode('ind_comites') && blocoOperComites(f), pode('ind_sinistro') && blocoOperSin(f), pode('csat_ver') && blocoOperAval(f)].filter(Boolean);
  return `<section class="panel" style="padding:12px 16px;display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end" aria-label="Filtros compartilhados">
      <div class="fld f-date"><label for="ig_de">Mês inicial</label><input type="month" class="inp" id="ig_de" data-ig="mesDe" value="${f.mesDe}"></div>
      <div class="fld f-date"><label for="ig_ate">Mês final</label><input type="month" class="inp" id="ig_ate" data-ig="mesAte" value="${f.mesAte}"></div>
      <div class="fld" style="width:220px"><label for="ig_cli">Cliente</label><select class="inp" id="ig_cli" data-ig="clienteId">${opts(cliOpts(), f.clienteId, 'Todos')}</select></div>
      <div class="fld" style="width:200px"><label for="ig_uni">Unidade</label><select class="inp" id="ig_uni" data-ig="unidadeId">${opts(us.map(u => [u.id, (f.clienteId ? '' : cli(u.clienteId)?.nome + ' — ') + u.nome]), f.unidadeId, 'Todas')}</select></div>
      <div class="fld" style="width:120px"><label for="ig_curva">Curva</label><select class="inp" id="ig_curva" data-ig="curva">${opts(CURVAS, f.curva, 'Todas')}</select></div>
      <div class="fld" style="width:170px"><label for="ig_op">Operadora</label><select class="inp" id="ig_op" data-ig="operadoraId">${opts(DB.operadoras.map(o => [o.id, o.nome]), f.operadoraId, 'Todas')}</select></div>
      <button class="btn btn-g" data-a="ig-limpar">Limpar</button></section>
    <p class="rule-note" style="margin-top:8px">Os pilares não são somados entre si. Operadora não se aplica a Ações nem às avaliações de Ações (nenhuma operadora é inferida). Curva: Ações usam a classificação gravada na ação; Comitês, a classificação usada no planejamento.</p>
    ${blocoEstrategico(f)}
    ${oper.length ? `<h2 class="blk-h">Indicadores Operacionais</h2>${oper.join('')}` : ''}`;
}
const FICHAS = {
  csatAcoes: { f: 'Soma das notas válidas (1 a 5) das respostas de RH vinculadas a ações realizadas ÷ quantidade dessas notas.', u: 'Nota média (1 a 5)', p: 'Mês da data efetiva de realização da ação', fo: 'Avaliações importadas do Mast Digital (Pivot BI), vínculo confirmado', meta: () => `${fmtNota(csatMeta())}`, pop: 'Somente RH. Fora: respostas sem vínculo, vazias, inválidas, excluídas, testes e espectadores.' },
  csatCom: { f: 'Por comitê: média das notas válidas de conteúdo e clareza. Consolidado: soma das médias dos comitês avaliados ÷ quantidade de comitês avaliados (peso igual por comitê).', u: 'Nota média (1 a 5)', p: 'Mês da data da apresentação', fo: 'Pesquisa de Comitês importada (Pivot BI), com mapeamento confirmado e vínculo confirmado', meta: () => `${fmtNota(csatComiteMeta())} (meta inicial 2027)`, pop: 'Só comitês apresentados. Fora: entregas só por e-mail, comitês sem notas válidas, testes, duplicidades e respostas sem vínculo.' },
  cumprimento: { f: 'Comitês entregues por apresentação ou e-mail ÷ (comitês previstos − excluídos por falha justificada da operadora) × 100.', u: '%', p: 'Mês de referência do planejamento', fo: 'Comitês de Saúde', meta: () => 'Não definida', pop: 'Compromissos previstos no período (exceto retirados). Falha Mast permanece no denominador. Justificativa incompleta da operadora não exclui. Denominador zero: “Sem base elegível”. Meses em andamento: resultado parcial.' },
  impacto: { f: 'Comitês excluídos por falha justificada da operadora ÷ total de comitês previstos × 100.', u: '%', p: 'Mês de referência do planejamento', fo: 'Comitês de Saúde', meta: () => 'Não definida', pop: 'Mesma população do cumprimento. Comitê com várias operadoras conta uma vez no total; o detalhamento por operadora pode ter sobreposição.' },
  sinPrazo: { f: 'Obrigações com primeira disponibilização até o prazo ÷ obrigações medidas × 100. Amil: dia 10 do mês de referência (dia útil seguinte se cair em fim de semana ou feriado). Demais: 7 dias úteis após bases completas.', u: '%', p: 'Mês de referência da obrigação (envio antecipado conta na referência atendida)', fo: 'Envio de Sinistralidade (datas informadas manualmente)', meta: () => `${sinMeta()}% — proposta, sujeita à validação do piloto`, pop: 'Medidas: entregues e vencidas sem entrega. Não elegíveis: em aberto dentro do prazo e aguardando operadora (bases incompletas). Premissa: dia 10 corrido para Amil.' },
  recorrentes: { f: 'Clientes com três obrigações mensais consecutivas não regularizadas (marcos do dia 10 para Amil e 15 para as demais) e situação do acionamento do Relacionamento.', u: 'Clientes', p: 'Meses de referência das obrigações', fo: 'Envio de Sinistralidade', meta: () => 'Não definida', pop: 'Três referências consecutivas (não 90 dias corridos). O acionamento não regulariza as entregas.' },
};
function modalFicha(k) {
  const x = FICHAS[k], t = indicadoresEstrategicos(ui.indG).find(i => i.k === k)?.t || k, f = ui.indG;
  abrirModal({ titulo: `Ficha técnica · ${t}`, corpo: `<dl class="ficha"><dt>Fórmula</dt><dd>${x.f}</dd><dt>Unidade</dt><dd>${x.u}</dd><dt>Período</dt><dd>${x.p}. Seleção atual: ${fmtMes(f.mesDe)} a ${fmtMes(f.mesAte)}.</dd><dt>Fonte</dt><dd>${x.fo}</dd><dt>Meta</dt><dd>${x.meta()}</dd><dt>População e não elegíveis</dt><dd>${x.pop}</dd><dt>Responsáveis</dt><dd>Não definidos nesta versão (a indicar pela coordenação da Medicina Preventiva).</dd></dl>`, rodape: '<button class="btn" data-a="modal-fechar">Fechar</button>' });
}
function modalRegistros(k) { const { cab, lin } = registrosInd(k, ui.indG, true); abrirModal({ titulo: 'Registros de origem', wide: true, corpo: tabelaRegistros(cab, lin), rodape: '<button class="btn" data-a="modal-fechar">Fechar</button>' }); }
const tabelaRegistros = (cab, lin) => lin.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr>${cab.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${lin.map(l => `<tr>${l.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="muted">Nenhum registro no período e filtros.</p>';
function registrosInd(k, f, modal) {
  let cab = [], lin = [];
  const lk = (h, t) => `<a href="#${h}" ${modal ? 'data-a="modal-fechar"' : ''}>${esc(t)}</a>`;
  if (k === 'csatAcoes') { cab = ['Ação', 'Cliente', 'Data efetiva', 'Notas RH', 'Média']; const c = calcCsat({ ...fAcoes(f), publico: 'rh' }); const g = {}; c.validas.forEach(r => (g[r.acaoId] = g[r.acaoId] || []).push(r.d.nota)); lin = Object.entries(g).map(([id, n]) => { const a = byId(DB.acoes, id); return [lk('acao-' + id, id), esc(cli(a.clienteId)?.nome), fmtData(dataRef(a)), n.length, fmtNota(n.reduce((s, v) => s + v, 0) / n.length)]; }); }
  if (k === 'csatCom') { cab = ['Comitê', 'Cliente', 'Produtos', 'Apresentação', 'Notas válidas', 'Média']; lin = calcCsatComites(f).avaliados.map(x => [lk('comite-' + x.cm.id, x.cm.id), esc(cli(x.cm.clienteId).nome), prodsDoComite(x.cm).map(p => PRODUTOS[p] || 'a classificar').join(' e '), fmtData(dataApresentacao(x.cm)), x.r.n, fmtNota(x.r.media)]); }
  if (k === 'cumprimento' || k === 'impacto') { cab = ['Comitê', 'Cliente', 'Mês de referência', 'Situação', 'No cálculo']; const c = calcComites(f); lin = c.L.map(cm => { const s = situacaoCom(cm); return [lk('comite-' + cm.id, cm.id), esc(cli(cm.clienteId).nome), fmtMes(cm.mesRef), s.t, exclusaoOpAtiva(cm) ? 'Excluído do denominador (impacto)' : entregue(cm) ? 'Numerador e denominador' : 'Denominador']; }); }
  if (k === 'sinPrazo') { cab = ['Obrigação', 'Cliente', 'Produto / contrato', 'Referência', 'Situação', 'Medida']; lin = calcSin(f).S.map(({ o, s }) => [lk('sin-' + o.id, o.id), esc(cli(o.clienteId).nome), esc(nomeContrato(contr(o.contratoId))), fmtMes(o.refMes), EST_SIN[s.k][0] + (s.antecipado ? ' · antecipado' : ''), s.medido ? 'Sim' : 'Não elegível']); }
  if (k === 'recorrentes') { cab = ['Cliente', 'Contrato', 'Referências', 'Acionamento']; lin = seqFiltradas(f).map(x => [esc(cli(x.clienteId).nome), esc(nomeContrato(contr(x.contratoId))), x.refs.map(fmtMes).join(', '), x.acionamento ? `${ACION_SIT[x.acionamento.situacao]} · ${fmtData(x.acionamento.data)}` : 'Não registrado']); }
  return { cab, lin };
}
Object.assign(acoesClique, {
  'ig-limpar': () => { ui.indG = indGPadrao(); render(); },
  'ind-ficha': el => modalFicha(el.dataset.k),
  'ind-reg': el => modalRegistros(el.dataset.k),
});
document.addEventListener('change', ev => { const t = ev.target; if (t.dataset.ig && ui.indG) { ui.indG[t.dataset.ig] = t.value; if (t.dataset.ig === 'clienteId') ui.indG.unidadeId = ''; const id = t.id; render(); $('#' + id)?.focus(); } });
/* ---- src/15b_estrat.js ---- */
/* ===================== Indicadores estratégicos formais: gestão completa (v6.1) ===================== */
const IND_ESTR = {
  csatAcoes: { t: 'CSAT das Ações de Saúde — RH', perm: 'csat_ver', unid: 'Nota média, escala de 1 a 5', esc: 'nota', desde: null,
    formula: 'Soma das notas válidas (1 a 5) das respostas do RH contratante vinculadas a ações realizadas ÷ quantidade dessas notas. A opinião dos espectadores é exibida separadamente e não entra no cálculo.',
    fonte: 'Avaliações importadas do Mast Digital (Pivot BI), com vínculo confirmado à ação', base: 'respostas válidas do RH', mesRef: 'mês da data efetiva de realização da ação',
    fora: 'Respostas sem vínculo confirmado, vazias, inválidas, excluídas, testes e respostas de espectadores.' },
  csatCom: { t: 'CSAT dos Comitês de Saúde', perm: 'ind_comites', unid: 'Nota média, escala de 1 a 5', esc: 'nota', desde: '2027-01',
    formula: 'Para cada comitê apresentado: média das notas válidas de conteúdo e clareza. Resultado: soma das médias dos comitês avaliados ÷ quantidade de comitês avaliados (mesmo peso por comitê).',
    fonte: 'Pesquisa de Comitês importada do Mast Digital (Pivot BI), com colunas de conteúdo e clareza confirmadas e vínculo confirmado ao comitê', base: 'comitês avaliados', mesRef: 'mês da data da apresentação',
    fora: 'Comitês sem apresentação (inclusive entregues só por e-mail), comitês sem notas válidas, testes, duplicidades e respostas sem vínculo confirmado.' },
  sinPrazo: { t: 'Disponibilização dos Relatórios de Sinistralidade no prazo', perm: 'ind_sinistro', unid: 'Percentual (%)', esc: 'pct', desde: '2027-01',
    formula: 'Relatórios disponibilizados dentro do prazo ÷ relatórios elegíveis previstos para o período × 100. Um relatório por cliente, contrato/operadora e competência; vale a primeira disponibilização (Mast Digital ou e-mail), sem duplicar por canal.',
    fonte: 'Envio de Sinistralidade (datas de bases completas e de disponibilização informadas manualmente)', base: 'relatórios elegíveis', mesRef: 'mês de referência da obrigação (envios antecipados contam na referência atendida)',
    fora: 'Obrigações em aberto ainda dentro do prazo e obrigações aguardando operadora (bases incompletas, para as demais operadoras). Sinistro Linear é complementar e não conta como relatório.',
    prazo: 'Amil: até o dia 10 do mês de referência; quando o dia 10 cai em fim de semana ou feriado, até o dia útil seguinte. Demais operadoras: 7 dias úteis a partir do próximo dia útil após o recebimento completo das bases.' },
};
const SIT_IND = { atingida: ['Meta atingida', 'st-realizada'], nao_atingida: ['Meta não atingida', 'meta-abaixo'], sem: ['Sem medição', 'st-cancelada nodot'], sem_meta: ['Sem meta definida', 'st-cancelada nodot'], nao_comparavel: ['Série anterior — não comparável', 'st-planejado'] };
const DECISOES_REV = ['Manter igual', 'Ajustar meta', 'Ajustar critério/fórmula', 'Ajustar meta e critério', 'Descontinuar como indicador estratégico'];
const NAO_COMPARAVEL_TXT = 'Os resultados anteriores a 2027 de Comitês e de Sinistralidade vêm de registros históricos e de transição, com critérios diferentes. Eles aparecem para consulta, mas não formam uma série diretamente comparável com os critérios vigentes e não entram na contagem de meses na meta.';
function metaEntrada(k, ano) { return (DB.config.indMetas?.[k] || []).filter(x => x.ano === +ano).slice(-1)[0] || null; }
function metaDe(k, ano) { return (DB.config.indMetas?.[k] || []).filter(x => x.ano === +ano && x.meta != null && ['vigente', 'proposta'].includes(x.status)).slice(-1)[0] || null; }
const fmtInd = (k, v) => v == null ? '—' : IND_ESTR[k].esc === 'pct' ? fmtPctV(v) : fmtNota(v);
const fmtMetaInd = (k, e) => e ? (IND_ESTR[k].esc === 'pct' ? fmtPctV(e.meta) : fmtNota(e.meta)) + (e.status === 'proposta' ? ' (proposta)' : '') : 'Sem meta definida';
function resultadoMes(k, f, m) {
  const g = { ...f, mesDe: m, mesAte: m };
  if (k === 'csatAcoes') { const c = calcCsat({ ...fAcoes(g), publico: 'rh' }), e = calcCsat({ ...fAcoes(g), publico: 'esp' }); return { v: c.media, n: c.n, base: c.n ? `${c.n} respostas válidas do RH · ${c.avaliadas} ações avaliadas` : 'nenhuma resposta válida do RH', esp: e }; }
  if (k === 'csatCom') { const c = calcCsatComites(g); return { v: c.media, n: c.avaliados.length, base: `${c.avaliados.length} comitês avaliados de ${c.apresentados} apresentados`, semAval: c.apresentados - c.avaliados.length }; }
  const s = calcSin(g); return { v: s.pct, n: s.medidos.length, base: `${s.noPrazo.length} no prazo de ${s.medidos.length} relatórios elegíveis${s.emAberto.length || s.aguardando.length ? ` · fora: ${s.emAberto.length} em aberto no prazo, ${s.aguardando.length} aguardando operadora` : ''}`, s };
}
function situacaoInd(k, m, v) {
  if (v == null) return 'sem';
  if (IND_ESTR[k].desde && m < IND_ESTR[k].desde) return 'nao_comparavel';
  const e = metaDe(k, m.slice(0, 4)); if (!e) return 'sem_meta';
  return v >= e.meta - 1e-9 ? 'atingida' : 'nao_atingida';
}
function serieInd(k, f) { return mesesDoFiltro(f).map(m => { const r = resultadoMes(k, f, m); return { m, ...r, meta: metaDe(k, m.slice(0, 4)), sit: situacaoInd(k, m, r.v), just: DB.indJust.filter(j => j.k === k && j.mes === m) }; }); }
function resumoInd(k, f) {
  const S = serieInd(k, f), atual = S[S.length - 1], ult = S.slice().reverse().find(x => x.v != null) || null;
  const comp = S.filter(x => x.sit === 'atingida' || x.sit === 'nao_atingida');
  return { S, atual, ult, medidos: comp.length, naMeta: comp.filter(x => x.sit === 'atingida').length, parcial: atual && atual.m === hojeSP().slice(0, 7), naoComp: S.some(x => x.sit === 'nao_comparavel') };
}
function pontosAtencao(k, f, R) {
  const p = [];
  R.S.filter(x => x.sit === 'nao_atingida').forEach(x => p.push(`${fmtMes(x.m)}: ${fmtInd(k, x.v)} abaixo da meta ${fmtMetaInd(k, x.meta)}${x.just.length ? ' — justificado' : ' — sem justificativa registrada'}.`));
  const semMed = R.S.filter(x => x.sit === 'sem' && (!IND_ESTR[k].desde || x.m >= IND_ESTR[k].desde)); if (semMed.length) p.push(`Sem medição em ${semMed.map(x => fmtMes(x.m)).join(', ')}.`);
  if (R.parcial) p.push(`${fmtMes(R.atual.m)} ainda está em andamento: o resultado do mês é parcial.`);
  if (k === 'csatAcoes') { const a = pendentesCsat('rh').aguardando; if (a) p.push(`${a} resposta(s) do RH aguardando vínculo não entram no cálculo.`); R.S.filter(x => x.n > 0 && x.n < 5).forEach(x => p.push(`${fmtMes(x.m)}: base pequena (${x.n} respostas).`)); }
  if (k === 'csatCom') { const sa = R.S.reduce((s, x) => s + (x.semAval || 0), 0); if (sa) p.push(`${sa} comitê(s) apresentado(s) no período sem avaliação válida (fora do cálculo; ausência de resposta não vira zero).`); const ag = (DB.comCsat?.respostas || []).filter(r => !r.comiteId && !r.teste && !r.excluida).length; if (ag) p.push(`${ag} resposta(s) da pesquisa de Comitês aguardando vínculo.`); p.push('Revisão da meta prevista após os primeiros seis meses de 2027.'); }
  if (k === 'sinPrazo') { const s = calcSin(f); if (s.vencidas.length) p.push(`${s.vencidas.length} relatório(s) com prazo vencido e sem disponibilização.`); if (s.faltaJust.length) p.push(`${s.faltaJust.length} obrigação(ões) com justificativa obrigatória não registrada.`); if (s.aguardando.length) p.push(`${s.aguardando.length} obrigação(ões) aguardando operadora, fora da medição.`); const dup = competenciasDuplicadas(f); if (dup.length) p.push(`Competência repetida em mais de uma obrigação: ${dup.join('; ')}.`); }
  if (R.naoComp) p.push('Há meses anteriores a 2027 exibidos como série anterior, não comparável.');
  return p;
}
function competenciasDuplicadas(f) { const g = {}; DB.sinObrig.filter(o => !o.retirada && o.competencia && sinNoFiltro(o, { ...f, mesDe: '', mesAte: '' })).forEach(o => { const key = o.contratoId + '|' + o.competencia; (g[key] = g[key] || []).push(o); }); return Object.values(g).filter(x => x.length > 1).map(x => `${cli(x[0].clienteId)?.nome} · ${nomeContrato(contr(x[0].contratoId))} · competência ${fmtMes(x[0].competencia)} (${x.map(o => o.id).join(', ')})`); }
/* Gráfico mês a mês com a meta (degraus por ano) e situação de cada ponto. */
function graficoInd(k, S, alto = 170, compacto = false) {
  const W = compacto ? 400 : Math.max(560, S.length * 70 + 70), H = alto, L = 46, Rr = 16, T = 18, B = 26, pct = IND_ESTR[k].esc === 'pct';
  const vals = S.flatMap(x => [x.v, x.meta?.meta]).filter(v => v != null);
  const lo = pct ? Math.max(0, Math.floor((Math.min(80, ...vals) - 5) / 10) * 10) : Math.min(3.5, Math.floor(Math.min(...(vals.length ? vals : [4])) * 2) / 2 - 0.25), hi = pct ? 100 : 5;
  const y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo)), gw = (W - L - Rr) / S.length, x = i => L + gw * i + gw / 2;
  const ticks = pct ? [lo, (lo + hi) / 2, hi] : [lo, (lo + hi) / 2, hi].map(v => Math.round(v * 100) / 100);
  const metaSeg = S.map((s, i) => s.meta ? `<line x1="${L + gw * i}" x2="${L + gw * (i + 1)}" y1="${y(s.meta.meta)}" y2="${y(s.meta.meta)}" stroke="#b23b3b" stroke-width="1.5" stroke-dasharray="5 4"/>` : '').join('');
  let d = '', ab = false; S.forEach((s, i) => { if (s.v == null || s.sit === 'nao_comparavel') { ab = false; return; } d += `${ab ? 'L' : 'M'}${x(i)} ${y(s.v)}`; ab = true; });
  let dn = '', abn = false; S.forEach((s, i) => { if (s.v == null || s.sit !== 'nao_comparavel') { abn = false; return; } dn += `${abn ? 'L' : 'M'}${x(i)} ${y(s.v)}`; abn = true; });
  const cor = s => s.sit === 'atingida' ? ['#173F70', '#173F70'] : s.sit === 'nao_atingida' ? ['#fff', '#b23b3b'] : s.sit === 'nao_comparavel' ? ['#fff', '#9aa4b2'] : ['#fff', '#173F70'];
  return `<div class="chart-wrap"><svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;${compacto ? '' : `min-width:${Math.min(W, 520)}px;`}display:block" role="img" aria-label="${esc(IND_ESTR[k].t)}: ${S.map(s => `${fmtMes(s.m)} ${s.v == null ? 'sem medição' : fmtInd(k, s.v)}, ${SIT_IND[s.sit][0]}`).join('; ')}">
    ${ticks.map(v => `<line x1="${L}" x2="${W - Rr}" y1="${y(v)}" y2="${y(v)}" stroke="#eceff3"/><text x="${L - 6}" y="${y(v) + 4}" font-size="11" text-anchor="end" fill="#6b7686">${pct ? Math.round(v) + '%' : fmtNota(v)}</text>`).join('')}
    ${metaSeg}${dn ? `<path d="${dn}" fill="none" stroke="#9aa4b2" stroke-width="2" stroke-dasharray="2 3"/>` : ''}${d ? `<path d="${d}" fill="none" stroke="#173F70" stroke-width="2.4"/>` : ''}
    ${S.map((s, i) => { if (s.v == null) return `<text x="${x(i)}" y="${y(lo) - 4}" font-size="10" text-anchor="middle" fill="#9aa4b2">s/m</text>`; const [f1, st] = cor(s); return `<circle cx="${x(i)}" cy="${y(s.v)}" r="4.6" fill="${f1}" stroke="${st}" stroke-width="2"><title>${fmtMesLongo(s.m)}: ${fmtInd(k, s.v)} · ${SIT_IND[s.sit][0]} · ${s.base}</title></circle><text x="${x(i)}" y="${y(s.v) - 9}" font-size="11" text-anchor="middle" font-weight="600" fill="${s.sit === 'nao_atingida' ? '#9b2c2c' : s.sit === 'nao_comparavel' ? '#8a94a3' : '#17202c'}" ${compacto && S.length > 6 && i !== S.length - 1 && s.sit !== 'nao_atingida' ? 'display="none"' : ''}>${fmtInd(k, s.v)}</text>`; }).join('')}
    ${S.map((s, i) => compacto && S.length > 6 && i % 2 && i !== S.length - 1 ? '' : `<text x="${x(i)}" y="${H - 8}" font-size="11" text-anchor="middle" fill="#3f4a59">${fmtMes(s.m)}</text>`).join('')}</svg></div>`;
}
const badgeSitInd = s => `<span class="badge ${SIT_IND[s][1]}">${SIT_IND[s][0]}</span>`;
function cardIndEstr(k, f) {
  const D = IND_ESTR[k], R = resumoInd(k, f), a = R.atual, P = pontosAtencao(k, f, R), anoA = a.m.slice(0, 4);
  return `<article class="ie-card ie-formal" data-ind="${k}"><div class="ie-h"><h3>${D.t}</h3>${k === 'csatAcoes' ? avisoNA(f, ['operadoraId']) : ''}</div>
    <div class="ie-mes"><span class="ie-lbl">Resultado de ${fmtMesLongo(a.m).toLowerCase()}${R.parcial ? ' (parcial)' : ''}</span><div class="ie-v">${a.v == null ? '—' : fmtInd(k, a.v)} ${badgeSitInd(a.sit)}</div>
      <p class="ie-b">Meta ${anoA}: <b>${fmtMetaInd(k, metaDe(k, anoA))}</b> · quanto maior, melhor · mensal</p><p class="ie-b">Base: ${a.base}</p></div>
    <dl class="ie-dl"><div><dt>Último resultado disponível</dt><dd>${R.ult ? `<b>${fmtInd(k, R.ult.v)}</b> · competência ${fmtMes(R.ult.m)}` : 'Nenhum no período'}</dd></div>
      <div><dt>Meses na meta</dt><dd><b>${R.medidos ? `${R.naMeta} de ${R.medidos}` : '—'}</b> ${R.medidos ? (R.medidos === 1 ? 'mês medido' : 'meses medidos') : 'nenhum mês comparável medido'}</dd></div></dl>
    ${k === 'csatAcoes' ? `<p class="ie-esp">Espectadores (exibido à parte, fora do cálculo): <b>${a.esp?.media == null ? 'sem avaliações' : fmtNota(a.esp.media)}</b>${a.esp?.n ? ` · ${a.esp.n} respostas` : ''}</p>` : ''}
    ${graficoInd(k, R.S, 160, true)}
    ${R.naoComp ? '<p class="ie-nc">Pontos cinza: série anterior a 2027, não comparável com os critérios vigentes.</p>' : ''}
    ${P.length ? `<div class="ie-pa"><b>Pontos de atenção</b><ul>${P.slice(0, 3).map(t => `<li>${esc(t)}</li>`).join('')}</ul>${P.length > 3 ? `<span class="muted small">+${P.length - 3} na gestão do indicador</span>` : ''}</div>` : ''}
    <div class="ie-a"><button class="btn btn-sm btn-p" data-a="ie-gestao" data-k="${k}">Gestão do indicador</button><button class="btn btn-sm" data-a="ie-ficha" data-k="${k}">Ficha técnica</button><button class="btn btn-sm btn-g" data-a="ind-reg" data-k="${k}">Ver registros</button></div></article>`;
}
function cardApoio(x) {
  return `<article class="ie-card ie-apoio"><div class="ie-h"><h3>${x.t}</h3><span class="na-chip">Apoio à gestão · sem meta</span></div><div class="ie-v">${x.v}</div><p class="ie-b">${x.base}</p>
    ${x.evo ? `<div class="ie-evo">${sparkline(x.evo, null, x.fmt)}</div>` : ''}<div class="ie-a"><button class="btn btn-sm" data-a="ind-reg" data-k="${x.k}">Ver registros</button><button class="btn btn-sm btn-g" data-a="ind-ficha" data-k="${x.k}">Ficha técnica</button></div></article>`;
}
function blocoEstrategico(f) {
  const ks = Object.keys(IND_ESTR).filter(k => pode(IND_ESTR[k].perm));
  const apoio = indicadoresEstrategicos(f).filter(x => ['cumprimento', 'impacto', 'recorrentes'].includes(x.k));
  return `${ks.length ? `<h2 class="blk-h">Indicadores Estratégicos</h2><p class="rule-note">Indicadores formais com meta, acompanhados mensalmente. O mês do resultado é o mês final do período selecionado.${ks.some(k => IND_ESTR[k].desde) ? ' ' + NAO_COMPARAVEL_TXT : ''}</p><div class="ie-grid ie-grid3">${ks.map(k => cardIndEstr(k, f)).join('')}</div>` : ''}
    ${apoio.length ? `<h2 class="blk-h">Acompanhamentos de apoio à gestão</h2><p class="rule-note">Leituras gerenciais sem meta formal definida. Não são indicadores estratégicos.</p><div class="ie-grid">${apoio.map(cardApoio).join('')}</div>` : ''}`;
}
/* ----- Gestão do indicador (detalhe mensal, justificativas, metas e revisões) ----- */
function tabelaMetas(k) {
  const L = (DB.config.indMetas[k] || []).slice().sort((a, b) => a.ano - b.ano || (a.em || '').localeCompare(b.em || ''));
  const st = { vigente: 'Vigente', proposta: 'Proposta (em uso, sujeita à validação)', sem_meta: 'Sem meta formal', substituida: 'Substituída', proposta_revisao: 'Proposta de revisão (não vigente)' };
  return `<table class="tbl"><thead><tr><th>Ano</th><th>Meta</th><th>Situação</th><th>Observação</th><th>Registro</th></tr></thead><tbody>${L.map(e => `<tr><td>${e.ano}</td><td>${e.meta == null ? '—' : IND_ESTR[k].esc === 'pct' ? fmtPctV(e.meta) : fmtNota(e.meta)}</td><td>${st[e.status] || e.status}</td><td>${esc(e.obs || '')}</td><td class="small">${esc(e.por || '')}${e.em ? ' · ' + fmtDataHora(e.em) : ''}</td></tr>`).join('')}</tbody></table>`;
}
function modalGestaoInd(k) {
  const f = ui.indG, D = IND_ESTR[k], R = resumoInd(k, f), P = pontosAtencao(k, f, R), g = pode('ind_gestao');
  const revs = DB.indRevisoes.filter(r => r.k === k);
  abrirModal({ titulo: `Gestão do indicador · ${D.t}`, wide: true, corpo: `<div class="ig-modal">
    <p class="hint">Período: ${fmtMes(f.mesDe)} a ${fmtMes(f.mesAte)} · ${D.unid} · quanto maior, melhor · periodicidade mensal · mês de apuração: ${D.mesRef}.</p>
    ${graficoInd(k, R.S, 220)}
    <div class="ie-leg"><span><i class="lg-pt" style="background:#173F70"></i>Meta atingida</span><span><i class="lg-pt" style="border-color:#b23b3b"></i>Meta não atingida</span><span><i class="lg-pt" style="border-color:#9aa4b2"></i>Série anterior (não comparável)</span><span><i class="lg-meta"></i>Meta do ano</span></div>
    <p style="margin:8px 0"><b>Meses na meta: ${R.medidos ? `${R.naMeta} de ${R.medidos}` : 'nenhum mês comparável medido'}</b>${R.ult ? ` · último resultado disponível: ${fmtInd(k, R.ult.v)} (competência ${fmtMes(R.ult.m)})` : ''}</p>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Mês</th><th class="num">Resultado</th><th>Base do cálculo</th><th>Meta</th><th>Situação</th><th>Justificativa</th></tr></thead><tbody>
    ${R.S.map(s => `<tr><td class="nowrap">${fmtMesLongo(s.m)}${s.m === hojeSP().slice(0, 7) ? ' <span class="tag">parcial</span>' : ''}</td><td class="num"><b>${s.v == null ? '—' : fmtInd(k, s.v)}</b></td><td class="small">${s.base}${k === 'csatAcoes' && s.esp?.n ? `<div class="l2">Espectadores (separado): ${fmtNota(s.esp.media)} · ${s.esp.n}</div>` : ''}</td><td>${s.sit === 'nao_comparavel' ? '—' : fmtMetaInd(k, s.meta)}</td><td>${badgeSitInd(s.sit)}</td>
      <td class="small">${s.just.map(j => `${esc(j.texto)}<div class="l2">${esc(j.por)} · ${fmtDataHora(j.em)}</div>`).join('')}${g && (s.sit === 'nao_atingida' || s.sit === 'sem') ? `<button class="linkbtn" data-a="ie-just" data-k="${k}" data-m="${s.m}">${s.just.length ? 'Acrescentar' : 'Registrar justificativa'}</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
    <h3 class="ig-h">Pontos de atenção</h3>${P.length ? `<ul class="ig-ul">${P.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '<p class="muted">Nenhum.</p>'}
    ${R.naoComp ? `<div class="alert alert-info" style="margin-top:8px">${NAO_COMPARAVEL_TXT}</div>` : ''}
    <h3 class="ig-h">Histórico de metas</h3>${tabelaMetas(k)}
    <h3 class="ig-h">Revisões registradas</h3>${revs.length ? `<ul class="hist">${revs.slice().reverse().map(r => `<li><b>${r.tipo} ${r.anoRevisado} → ${r.anoAlvo}: ${esc(r.decisao)}</b>${r.metaProposta != null ? ` · meta proposta ${IND_ESTR[k].esc === 'pct' ? fmtPctV(r.metaProposta) : fmtNota(r.metaProposta)}` : ''}<div class="l2">Ajustes: ${esc(r.ajustes || '—')} · Racional: ${esc(r.racional || '—')}${r.justificativa ? ' · Justificativa: ' + esc(r.justificativa) : ''}</div><div class="l2">${esc(r.por)} · ${fmtDataHora(r.em)}</div></li>`).join('')}</ul>` : '<p class="muted">Nenhuma revisão registrada.</p>'}
    </div>`, rodape: `<button class="btn" data-a="modal-fechar">Fechar</button>${g ? `<button class="btn btn-p" data-a="ie-revisao" data-k="${k}">Ficha de revisão</button>` : ''}` });
}
function modalFichaInd(k) {
  const D = IND_ESTR[k], adm = ehAdm(), resp = DB.config.indResp?.[k] || '';
  abrirModal({ titulo: `Ficha técnica · ${D.t}`, wide: true, corpo: `<dl class="ficha"><dt>Fórmula</dt><dd>${D.formula}</dd>${D.prazo ? `<dt>Regras de prazo</dt><dd>${D.prazo}</dd>` : ''}<dt>Unidade</dt><dd>${D.unid}</dd><dt>Direção</dt><dd>Quanto maior, melhor</dd><dt>Periodicidade</dt><dd>Mensal (${D.mesRef})</dd>
    <dt>Base do cálculo</dt><dd>${D.base[0].toUpperCase() + D.base.slice(1)}</dd><dt>Fora do cálculo</dt><dd>${D.fora}</dd><dt>Fonte</dt><dd>${D.fonte}</dd>
    <dt>Responsável</dt><dd>${adm ? `<div style="display:flex;gap:6px"><input class="inp" id="ir_resp" value="${esc(resp)}" maxlength="80" placeholder="Não definido"><button class="btn btn-sm" data-a="ie-resp" data-k="${k}">Salvar</button></div>` : esc(resp || 'Não definido')}</dd>
    <dt>Situação mensal</dt><dd>Meta atingida (resultado ≥ meta), meta não atingida, sem medição (sem base no mês), sem meta definida para o ano, ou série anterior não comparável.</dd>
    ${D.desde ? `<dt>Comparabilidade</dt><dd>Série vigente a partir de ${fmtMesLongo(D.desde).toLowerCase()}. ${NAO_COMPARAVEL_TXT}</dd>` : ''}</dl>
    <h3 class="ig-h">Histórico de metas</h3>${tabelaMetas(k)}`, rodape: '<button class="btn" data-a="modal-fechar">Fechar</button>' });
}
function modalRevisao(k) {
  const D = IND_ESTR[k], ano = anoAtual(), anos = [ano - 1, ano, ano + 1].filter(a => a >= 2026);
  const resumoAno = a => { const R = resumoInd(k, { ...ui.indG, mesDe: a + '-01', mesAte: a + '-12' }); return `${a}: ${R.medidos ? `${R.naMeta} de ${R.medidos} meses na meta` : 'nenhum mês comparável medido'}${R.ult ? `; último resultado ${fmtInd(k, R.ult.v)} (${fmtMes(R.ult.m)})` : ''}; meta ${fmtMetaInd(k, metaDe(k, a))}.`; };
  modalForm(`Ficha de revisão · ${D.t}`, `<div class="full alert alert-info">${anos.map(resumoAno).map(esc).join('<br>')}</div>
    ${fld('rv_tipo', 'Tipo de revisão', `<select class="inp" id="rv_tipo">${opts(k === 'csatCom' ? ['Anual', 'Após o 1º semestre'] : ['Anual'], 'Anual', null)}</select>`, { cls: 'c6' })}
    ${fld('rv_ano', 'Ano revisado', `<select class="inp" id="rv_ano">${opts(anos.map(a => [a, a]), ano, null)}</select>`, { cls: 'c6' })}
    ${fld('rv_dec', 'Decisão para o próximo ano', `<select class="inp" id="rv_dec">${opts(DECISOES_REV, '')}</select>`, { req: 1, cls: 'full' })}
    ${fld('rv_aj', 'Ajustes propostos', `<textarea class="inp" id="rv_aj" maxlength="600"></textarea>`, { cls: 'full' })}
    ${fld('rv_meta', `Meta proposta (${D.esc === 'pct' ? '%' : 'escala 1 a 5'})`, `<input class="inp num" id="rv_meta" inputmode="decimal">`, { cls: 'c6', hint: 'Fica registrada como proposta no histórico de metas; não substitui a meta vigente.' })}
    ${fld('rv_rac', 'Racional', `<textarea class="inp" id="rv_rac" maxlength="600"></textarea>`, { req: 1, cls: 'full' })}
    ${fld('rv_just', 'Justificativa (obrigatória quando a decisão não for “Manter igual”)', `<textarea class="inp" id="rv_just" maxlength="600"></textarea>`, { cls: 'full' })}`, () => {
    const d = { tipo: mv('rv_tipo'), anoRevisado: +mv('rv_ano'), decisao: mv('rv_dec'), ajustes: mv('rv_aj'), racional: mv('rv_rac'), justificativa: mv('rv_just') }, mt = mv('rv_meta'), e = {};
    d.anoAlvo = d.tipo === 'Anual' ? d.anoRevisado + 1 : d.anoRevisado; d.metaProposta = mt ? parseValor(mt) : null;
    if (!d.decisao) e.rv_dec = 'Selecione a decisão.'; if (d.racional.length < 10) e.rv_rac = 'Explique o racional (mínimo de 10 caracteres).';
    if (d.decisao && d.decisao !== 'Manter igual' && d.justificativa.length < 10) e.rv_just = 'Justificativa obrigatória quando a decisão não é “Manter igual”.';
    if (/meta/i.test(d.decisao) && d.metaProposta == null) e.rv_meta = 'Informe a meta proposta.';
    if (d.metaProposta != null && (isNaN(d.metaProposta) || (D.esc === 'pct' ? d.metaProposta <= 0 || d.metaProposta > 100 : d.metaProposta < 1 || d.metaProposta > 5))) e.rv_meta = 'Valor fora da escala.';
    if (mostrarErros(e, $('#modalRoot'))) return false;
    const em = new Date().toISOString();
    DB.indRevisoes.push({ k, ...d, em, por: usr().nome });
    if (d.metaProposta != null && d.decisao !== 'Manter igual') DB.config.indMetas[k].push({ ano: d.anoAlvo, meta: d.metaProposta, status: 'proposta_revisao', obs: `Proposta da revisão ${d.tipo.toLowerCase()} de ${d.anoRevisado}: ${d.decisao}. ${d.racional}`, em, por: usr().nome });
    toast('Revisão registrada. A meta vigente só muda após aprovação formal.'); return true;
  });
}
function modalJustInd(k, m) {
  modalForm(`Justificativa · ${IND_ESTR[k].t} · ${fmtMesLongo(m)}`, fld('ij_txt', 'Justificativa / ponto de atenção', `<textarea class="inp" id="ij_txt" maxlength="600"></textarea>`, { req: 1, cls: 'full', hint: 'A justificativa explica o resultado; não altera o resultado nem a situação em relação à meta.' }), () => {
    const t = mv('ij_txt'); if (t.length < 10) { mostrarErros({ ij_txt: 'Mínimo de 10 caracteres.' }, $('#modalRoot')); return false; }
    DB.indJust.push({ k, mes: m, texto: t, em: new Date().toISOString(), por: usr().nome }); toast('Justificativa registrada.'); setTimeout(() => modalGestaoInd(k)); return true;
  });
}
Object.assign(acoesClique, {
  'ie-gestao': el => modalGestaoInd(el.dataset.k),
  'ie-ficha': el => modalFichaInd(el.dataset.k),
  'ie-revisao': el => modalRevisao(el.dataset.k),
  'ie-just': el => modalJustInd(el.dataset.k, el.dataset.m),
  'ie-resp': el => { if (!ehAdm()) return; DB.config.indResp[el.dataset.k] = $('#ir_resp').value.trim(); salvar(); toast('Responsável atualizado.'); modalFichaInd(el.dataset.k); },
});
/* ---- src/16_jornada.js ---- */
/* ===================== Jornada do Cliente ===================== */
const JOR_CAT = { planejado: 'Planejado', agendado: 'Agendado', realizado: 'Realizado', entregue: 'Enviado por e-mail / disponibilizado', cancelado: 'Cancelado', nao_realizado: 'Não realizado' };
const JOR_TIPO = { acao: 'Ação de saúde', comite: 'Comitê', sin: 'Sinistralidade' };
const JOR_IC = {
  acao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/></svg>',
  comite: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="3"/><circle cx="16.5" cy="9" r="2.5"/><path d="M3 19c0-3 2.4-5 5-5s5 2 5 5M13.5 19c.2-2.4 1.6-4 3-4 1.9 0 3.5 1.6 3.5 4"/></svg>',
  sin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 17v-3M12 17v-6M15 17v-2"/></svg>',
};
function jorPadrao() { const n = x => DB.acoes.filter(a => a.clienteId === x.id).length + 3 * DB.comites.filter(m => m.clienteId === x.id).length; const c = DB.clientes.slice().sort((a, b) => n(b) - n(a) || a.nome.localeCompare(b.nome))[0]; return { clienteId: c?.id || '', ano: anoAtual(), unidadeId: '', tipo: '', cat: '', sin: false, produto: '' }; }
/* Registros da jornada: os mesmos registros operacionais; o identificador se mantém do planejamento à realização. */
function eventosJornada(j, o = {}) {
  const ano = String(j.ano), r = [], cid = j.clienteId, perm = o.perm || pode;
  if (perm('acoes_acessar') && (!j.tipo || j.tipo === 'acao')) DB.acoes.filter(a => a.clienteId === cid && (!j.unidadeId || a.unidadeId === j.unidadeId)).forEach(a => {
    const d = dataRef(a); if (d.slice(0, 4) !== ano) return;
    const cat = a.status === 'realizada' ? 'realizado' : a.status === 'cancelada' ? 'cancelado' : a.status === 'agendada' ? 'agendado' : 'planejado';
    r.push({ id: a.id, tipo: 'acao', data: d, mes: d.slice(0, 7), titulo: `${tipoA(a.tipoAcaoId)?.nome || 'Ação'}${a.tema ? ' — ' + a.tema : ''}`, unidade: uni(a.unidadeId)?.nome || '', modalidade: MODALIDADES[a.modalidade] || '', cat, situacao: STATUS_LONGO[a.status] + (pendente(a) ? ' · atualização pendente' : ''),
      detalhe: a.status === 'realizada' && a.realizacao?.participantes != null ? `${a.realizacao.participantes} participantes` : a.status === 'agendada' ? `${a.inicio}–${a.fim}` : '', interno: a.status === 'cancelada' ? `Cancelada por solicitação de: ${SOLIC_CANC[a.cancelamento?.solicitante] || 'Não classificado'}${a.cancelamento?.motivoCat ? ' · ' + a.cancelamento.motivoCat : ''}` : '', obs: a.observacoes || '', link: '#acao-' + a.id, participantes: a.realizacao?.participantes });
  });
  if (perm('com_ver') && (!j.tipo || j.tipo === 'comite')) DB.comites.filter(cm => cm.clienteId === cid && !cm.retirado && (!j.produto || prodsDoComite(cm).includes(j.produto === 'sem' ? '' : j.produto)) && (!j.unidadeId || !(cm.unidadeIds || []).length || cm.unidadeIds.includes(j.unidadeId))).forEach(cm => {
    const s = situacaoCom(cm), ap = cm.entregas.find(e => e.tipo === 'apresentacao'), em = cm.entregas.find(e => e.tipo === 'email'), x = ap || em;
    let data = '', mes = cm.mesRef, cat;
    if (x) { data = x.data || ''; mes = (x.data || '').slice(0, 7) || x.mes || cm.mesRef; cat = ap ? 'realizado' : 'entregue'; }
    else if (s.k === 'mast' || s.k === 'operadora' || s.k === 'opIncompleta') cat = 'nao_realizado';
    else { cat = cm.andamento === 'agendado' ? 'agendado' : 'planejado'; data = cm.data || ''; if (data) mes = data.slice(0, 7); }
    if (mes.slice(0, 4) !== ano) return;
    r.push({ id: cm.id, tipo: 'comite', data, mes, titulo: 'Comitê de Saúde' + (cm.objetivo ? ' — ' + cm.objetivo : ''), produtos: prodsDoComite(cm), unidade: (cm.unidadeIds || []).map(u => uni(u)?.nome).join(', ') || 'Todas as unidades', modalidade: MODALIDADES[cm.modalidade] || (em && !ap ? 'Material por e-mail' : ''), cat,
      situacao: s.t, detalhe: [prodsDoComite(cm).filter(Boolean).length ? 'Contempla ' + prodsDoComite(cm).filter(Boolean).map(p => PRODUTOS[p]).join(' e ') : '', ap && em ? `Material enviado por e-mail em ${em.data ? fmtData(em.data) : fmtMes(em.mes)} e apresentado depois` : '', ap?.participantes ? `${ap.participantes} participantes` : '', x && !x.data ? 'data histórica sem dia' : '', mes !== cm.mesRef ? `referência do planejamento: ${fmtMes(cm.mesRef)}` : ''].filter(Boolean).join(' · '),
      interno: cm.falha && !cm.falha.resolvida && !x ? (cm.falha.tipo === 'mast' ? `Falha Mast (${FALHA_MAST_CAT[cm.falha.categoria]}): ${cm.falha.detalhe}` : `Operadora ${opsTxt(cm.falha.operadoraIds || [])}: ${FALHA_OP_MOTIVO[cm.falha.motivo] || ''}`) : '', obs: cm.observacoes || '', link: '#comite-' + cm.id });
  });
  if (o.sin && perm('sin_ver') && (!j.tipo || j.tipo === 'sin')) DB.sinObrig.filter(x => x.clienteId === cid && !x.retirada && (!j.produto || prodDoObrig(x) === (j.produto === 'sem' ? '' : j.produto)) && (!j.unidadeId || !x.unidadeId || x.unidadeId === j.unidadeId)).forEach(x => {
    const s = estadoSin(x), e = s.e, data = e?.data || '', mes = data ? data.slice(0, 7) : x.refMes; if (mes.slice(0, 4) !== ano) return;
    r.push({ id: x.id, tipo: 'sin', data, mes, titulo: `Relatório de sinistralidade — ${produtoTxt(contr(x.contratoId))} · ${oper(contr(x.contratoId)?.operadoraId)?.nome || ''}`, unidade: uni(x.unidadeId)?.nome || '', modalidade: e ? CANAIS_SIN[e.canal] : '', cat: e ? 'entregue' : 'planejado', situacao: EST_SIN[s.k][0],
      detalhe: [`Referência atendida: ${fmtMesLongo(x.refMes).toLowerCase()}`, x.competencia ? `competência ${fmtMes(x.competencia)}` : '', s.antecipado ? 'envio antecipado' : ''].filter(Boolean).join(' · '), interno: '', obs: x.obs || '', link: '#sin-' + x.id });
  });
  return r.filter(x => !j.cat || x.cat === j.cat).sort((a, b) => (a.mes + (a.data || '~')).localeCompare(b.mes + (b.data || '~')) || a.id.localeCompare(b.id));
}
function resumoJornada(j, o = {}) {
  const perm = o.perm || pode, E = eventosJornada({ ...j, tipo: '', cat: '' }, { sin: true, perm }), c = (t, k) => E.filter(x => x.tipo === t && (!k || x.cat === k));
  const cc = calcCancelCliente({ mesDe: j.ano + '-01', mesAte: j.ano + '-12', clienteId: j.clienteId, unidadeId: j.unidadeId });
  const r = [];
  if (perm('acoes_acessar')) r.push(['Ações realizadas', c('acao', 'realizado').length], ['Ações planejadas/agendadas', c('acao', 'planejado').length + c('acao', 'agendado').length], ['Participações', fmtNum(c('acao', 'realizado').reduce((s, x) => s + (Number(x.participantes) || 0), 0))]);
  if (perm('com_ver')) r.push(['Comitês apresentados', c('comite', 'realizado').length], ['Comitês entregues por e-mail', c('comite', 'entregue').length], ['Comitês previstos', DB.comites.filter(cm => cm.clienteId === j.clienteId && cm.ano === +j.ano && !cm.retirado).length]);
  if (perm('sin_ver')) r.push(['Relatórios disponibilizados', c('sin', 'entregue').length]);
  if (perm('acoes_acessar') && (o.cancel !== false)) r.push(['Cancelamento de ações pelo cliente', cc.base.length ? `${cc.cliente.length} de ${cc.base.length} — ${fmtPctV(razao(cc.cliente.length, cc.base.length))}` : SEM_BASE]);
  return r;
}
function cabecalhoCliente(c, o = {}) {
  const s = situacaoCli(c), ks = contratosCli(c.id).filter(k => k.ativo !== false), ops = [...new Set(ks.map(k => k.operadoraId))].map(o => `${oper(o)?.nome || '?'} (${[...new Set(ks.filter(k => k.operadoraId === o).map(produtoTxt))].join(', ')})`);
  const us = DB.unidades.filter(u => u.clienteId === c.id);
  return { s, ops, us, vinc: `${c.vinculo}${c.vinculo === 'Outros' && c.vinculoOutro ? ' — ' + c.vinculoOutro : ''}` };
}
PAGINAS.jornada = () => {
  if (!ui.jor || !cli(ui.jor.clienteId)) ui.jor = jorPadrao();
  const j = ui.jor, c = cli(j.clienteId); if (!c) return '<div class="panel empty"><b>Nenhum cliente cadastrado.</b></div>';
  ensureCli(c); const H = cabecalhoCliente(c), E = eventosJornada(j, { sin: j.sin }), R = resumoJornada(j);
  const anos = [...new Set([anoAtual() - 1, anoAtual(), anoAtual() + 1, ...DB.comites.filter(x => x.clienteId === c.id).map(x => x.ano)])].sort();
  const meses = Array.from({ length: 12 }, (_, i) => `${j.ano}-${pad(i + 1, 2)}`);
  const cartao = x => `<a class="jc jc-${x.cat} jc-t-${x.tipo}" href="${x.link}"><span class="jc-ic">${JOR_IC[x.tipo]}</span><span class="jc-b"><span class="jc-q">${x.data ? fmtDataDia(x.data) : 'Previsto para ' + fmtMesLongo(x.mes).toLowerCase()}</span>
    <b class="jc-t">${esc(x.titulo)}</b><span class="jc-m">${esc([JOR_TIPO[x.tipo], x.unidade, x.modalidade].filter(Boolean).join(' · '))}</span>${x.detalhe ? `<span class="jc-m">${esc(x.detalhe)}</span>` : ''}${x.interno ? `<span class="jc-m jc-int">${esc(x.interno)}</span>` : ''}
    <span class="jc-s">${esc(x.situacao)}</span><span class="jc-id">${x.id} · ver detalhes</span></span></a>`;
  return `<div class="ah-head"><div><h1 class="pg-t">Jornada do Cliente</h1><p class="ah-sub">Alimentada pelos mesmos registros de Ações, Comitês e Sinistralidade.</p></div>
    <div class="actions">${pode('jor_pdf_interno') || pode('jor_pdf_cliente') ? `<div class="dd"><button class="btn" data-a="jor-dd" aria-expanded="${!!ui.jorDD}">Relatório detalhado ▾</button>${ui.jorDD ? `<div class="dd-m">${pode('jor_pdf_interno') ? '<button data-a="jor-pdf" data-v="interno">PDF interno</button>' : ''}${pode('jor_pdf_cliente') ? '<button data-a="jor-pdf" data-v="cliente">PDF para o cliente</button>' : ''}</div>` : ''}</div>` : ''}${pode('jor_pdf_cliente') ? '<button class="btn btn-p" data-a="rm-abrir">Exportar roadmap do cliente</button>' : ''}</div></div>
  <section class="panel" style="padding:12px 16px;display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">
    <div class="fld" style="width:240px"><label for="jr_cli">Cliente</label><select class="inp" id="jr_cli" data-jr="clienteId">${opts(cliOpts(), j.clienteId, null)}</select></div>
    <div class="fld" style="width:100px"><label for="jr_ano">Ano</label><select class="inp" id="jr_ano" data-jr="ano">${opts(anos.map(a => [a, a]), j.ano, null)}</select></div>
    <div class="fld" style="width:200px"><label for="jr_uni">Unidade</label><select class="inp" id="jr_uni" data-jr="unidadeId">${opts(H.us.map(u => [u.id, u.nome]), j.unidadeId, 'Todas')}</select></div>
    <div class="fld" style="width:170px"><label for="jr_tipo">Tipo de registro</label><select class="inp" id="jr_tipo" data-jr="tipo">${opts(Object.entries(JOR_TIPO).filter(([k]) => k !== 'sin' || j.sin), j.tipo, 'Todos')}</select></div>
    <div class="fld" style="width:180px"><label for="jr_prod">Produto <span class="muted small">(Comitês e Sinistralidade)</span></label><select class="inp" id="jr_prod" data-jr="produto">${opts([['saude', 'Saúde'], ['odonto', 'Odonto'], ['sem', 'Produto a classificar']], j.produto || '', 'Saúde e Odonto')}</select></div>
    <div class="fld" style="width:160px"><label for="jr_cat">Situação</label><select class="inp" id="jr_cat" data-jr="cat">${opts(Object.entries(JOR_CAT), j.cat, 'Todas')}</select></div>
    ${pode('sin_ver') ? `<label class="check" style="margin-bottom:8px"><input type="checkbox" id="jr_sin" ${j.sin ? 'checked' : ''}> Exibir entregas de sinistralidade</label>` : ''}</section>
  <section class="panel jor-h"><div class="jor-h1"><div><h2>${esc(c.nome)}</h2><p class="muted">${esc(H.vinc)} ${badgeCurva(curvaCli(c))} <span class="badge ${H.s.cls}">${H.s.t}</span></p></div>
    <dl class="kv"><div><dt>Operadoras</dt><dd>${esc(H.ops.join(', ') || '—')}</dd></div><div><dt>Gestor de Relacionamento</dt><dd>${esc(c.relacionamento.nome || '—')}<div class="l2">${esc([c.relacionamento.tel, c.relacionamento.email].filter(Boolean).join(' · '))}</div></dd></div></dl></div>
    <details class="jor-un"><summary>Contatos e endereços por unidade (${H.us.length})</summary><div class="jor-un-g">${H.us.map(u => `<div><b>${esc(u.nome)}</b><div class="l2">${esc(u.endereco || 'Endereço não informado')}</div><div class="l2">${esc([u.contatoNome, u.contatoTel, u.contatoEmail].filter(Boolean).join(' · '))}</div>${(u.contatosExtras || []).map(x => `<div class="l2">${esc([x.nome, x.cargo, x.tel, x.email].filter(Boolean).join(' · '))}</div>`).join('')}</div>`).join('')}</div></details></section>
  <div class="jor-res">${R.map(([l, v]) => `<div class="jr-k"><span>${l}</span><b>${v}</b></div>`).join('')}</div>
  ${secaoAderencia(j)}
  <div class="jor-leg"><span class="lg lg-pl">Planejado / agendado (contorno)</span><span class="lg lg-re">Realizado, enviado por e-mail ou disponibilizado (sólido)</span><span class="lg lg-ca">Cancelado / não realizado</span><span class="muted small">A situação está sempre escrita no cartão.</span></div>
  <div class="jor-tl">${meses.map(m => { const it = E.filter(x => x.mes === m); return `<details class="jm" ${it.length ? 'open' : ''}><summary><span class="jm-n">${MESES_C[+m.slice(5) - 1].toUpperCase()}</span><span class="jm-t">${fmtMesLongo(m)}</span><span class="jm-c">${it.length ? `${it.length} registro${it.length > 1 ? 's' : ''}` : 'sem registros'}</span></summary>${it.length ? `<div class="jm-g">${it.map(cartao).join('')}</div>` : ''}</details>`; }).join('')}</div>
  <p class="rule-note" style="margin-top:12px">Entregas efetivas aparecem pela data real. Envios antecipados de sinistralidade mostram a referência atendida, o que explica diferenças em relação ao indicador mensal. Registros apenas planejados não recebem dia fictício.</p>`;
};
document.addEventListener('change', ev => { const t = ev.target;
  if (t.dataset.jr && ui.jor) { ui.jor[t.dataset.jr] = t.dataset.jr === 'ano' ? +t.value : t.value; if (t.dataset.jr === 'clienteId') ui.jor.unidadeId = ''; if (t.dataset.jr === 'ano') ui.jor.corte = ''; const id = t.id; render(); $('#' + id)?.focus(); }
  if (t.id === 'jr_sin' && ui.jor) { ui.jor.sin = t.checked; if (!t.checked && ui.jor.tipo === 'sin') ui.jor.tipo = ''; render(); $('#jr_sin')?.focus(); }
  if (t.dataset.pdfo != null && ui.pdfOpc) { ui.pdfOpc[t.dataset.pdfo] = t.checked; atualizarPrevia(); }
});

/* ----- PDF: documento próprio para impressão (A4), com prévia ----- */
function htmlPdfJornada(modo, op) {
  const j = ui.jor, c = cli(j.clienteId), H = cabecalhoCliente(c), cliente = modo === 'cliente';
  let E = eventosJornada(j, { sin: j.sin });
  const omit = [];
  if (cliente && !op.cancelamentos) { const n = E.filter(x => x.cat === 'cancelado' || x.cat === 'nao_realizado').length; if (n) omit.push(`${n} cancelamento(s)/não realização(ões)`); E = E.filter(x => x.cat !== 'cancelado' && x.cat !== 'nao_realizado'); }
  const R = resumoJornada(j, { cancel: !cliente || op.cancelamentos });
  const filtros = [`Ano ${j.ano}`, j.produto ? 'Produto: ' + (PRODUTOS[j.produto] || 'a classificar') + ' (Comitês e Sinistralidade)' : '', j.unidadeId ? 'Unidade: ' + uni(j.unidadeId)?.nome : 'Todas as unidades', j.tipo ? 'Tipo: ' + JOR_TIPO[j.tipo] : 'Todos os tipos', j.cat ? 'Situação: ' + JOR_CAT[j.cat] : 'Todas as situações', j.sin ? 'Com entregas de sinistralidade' : 'Sem sinistralidade'];
  const gerado = new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, dateStyle: 'short', timeStyle: 'short' }).format(new Date());
  const meses = Array.from({ length: 12 }, (_, i) => `${j.ano}-${pad(i + 1, 2)}`), tri = [0, 1, 2, 3].map(q => meses.slice(q * 3, q * 3 + 3));
  const linha = x => `<div class="ev ev-${x.cat}"><div class="ev-q">${x.data ? fmtData(x.data) : 'Previsto para ' + fmtMesLongo(x.mes).toLowerCase()}</div><div class="ev-b"><div class="ev-t">${esc(x.titulo)}</div>
    <div class="ev-m">${esc([JOR_TIPO[x.tipo], x.unidade, x.modalidade].filter(Boolean).join(' · '))}${x.detalhe ? ' · ' + esc(x.detalhe) : ''}</div>${!cliente || op.detalhes ? `${x.interno ? `<div class="ev-m">${esc(x.interno)}</div>` : ''}${!cliente && x.obs ? `<div class="ev-m">Obs.: ${esc(x.obs)}</div>` : ''}` : ''}</div><div class="ev-s">${esc(x.situacao)}${!cliente ? `<div class="ev-id">${x.id}</div>` : ''}</div></div>`;
  const contatos = (!cliente || op.contatos) ? `<h2>Contatos e endereços por unidade</h2><table class="ct"><thead><tr><th>Unidade</th><th>Endereço</th><th>Contatos</th></tr></thead><tbody>${H.us.map(u => `<tr><td>${esc(u.nome)}</td><td>${esc(u.endereco || '—')}</td><td>${esc([u.contatoNome, u.contatoTel, u.contatoEmail].filter(Boolean).join(' · '))}${(u.contatosExtras || []).map(x => `<br>${esc([x.nome, x.cargo, x.tel, x.email].filter(Boolean).join(' · '))}`).join('')}</td></tr>`).join('')}</tbody></table>` : '';
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Jornada do Cliente — ${esc(c.nome)} — ${j.ano}</title><style>
  @page{size:A4;margin:16mm 14mm 18mm;@bottom-left{content:"${esc(c.nome).replace(/"/g, '')} · Jornada ${j.ano}${cliente ? '' : ' · uso interno'}";font:9pt Inter,Arial,sans-serif;color:#556172}@bottom-right{content:"Página " counter(page) " de " counter(pages);font:9pt Inter,Arial,sans-serif;color:#556172}}
  *{box-sizing:border-box}body{font:10.5pt/1.4 Inter,Arial,sans-serif;color:#17202c;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  h1{font-size:20pt;color:#173F70;margin:0 0 2mm}h2{font-size:12.5pt;color:#173F70;margin:6mm 0 2mm;break-after:avoid}h3{font-size:11pt;margin:4mm 0 2mm;color:#173F70;break-after:avoid}
  .top{border-bottom:2px solid #173F70;padding-bottom:3mm;margin-bottom:4mm}.sub{color:#556172;font-size:9.5pt}.tag{display:inline-block;border:1px solid #c4ccd7;border-radius:3mm;padding:0 2mm;font-size:8.5pt;margin-right:1mm}
  .res{display:grid;grid-template-columns:repeat(4,1fr);gap:2mm;margin:3mm 0}.res div{border:1px solid #dce2e9;border-radius:2mm;padding:2mm 3mm}.res span{display:block;font-size:8.5pt;color:#556172}.res b{font-size:13pt;color:#173F70}
  table{width:100%;border-collapse:collapse;font-size:9pt}th,td{border-bottom:1px solid #dce2e9;padding:1.4mm 2mm;text-align:left;vertical-align:top}th{background:#173F70;color:#fff}td.n,th.n{text-align:right}tr{break-inside:avoid}thead{display:table-header-group}
  .leg{display:flex;gap:4mm;flex-wrap:wrap;font-size:8.5pt;margin:2mm 0}.leg span{display:inline-flex;gap:1.5mm;align-items:center}.sw{width:4mm;height:3mm;border-radius:1mm;display:inline-block}
  .tri{break-before:page}.mes{display:flex;align-items:center;gap:2mm;margin:4mm 0 1.5mm;break-after:avoid}.mes b{background:#173F70;color:#fff;border-radius:1.5mm;padding:.5mm 2mm;font-size:9pt}.mes span{color:#556172;font-size:9pt}
  .ev{display:grid;grid-template-columns:30mm 1fr 38mm;gap:3mm;border:1px solid #dce2e9;border-left:2.2mm solid #173F70;border-radius:1.5mm;padding:2mm 3mm;margin-bottom:1.6mm;break-inside:avoid}
  .ev-planejado,.ev-agendado{border:1px dashed #8a94a3;border-left:2.2mm dashed #8a94a3;background:#fff}.ev-realizado,.ev-entregue{background:#eef2f7}.ev-cancelado,.ev-nao_realizado{border-left-color:#a3aab5;color:#4d5562}
  .ev-q{font-weight:600;font-size:9.5pt}.ev-t{font-weight:600;overflow-wrap:anywhere}.ev-m{font-size:8.8pt;color:#556172;overflow-wrap:anywhere}.ev-s{font-size:9pt;font-weight:600;overflow-wrap:anywhere}.ev-id{font-weight:400;color:#8a94a3;font-size:8pt}
  .vazio{color:#8a94a3;font-size:9pt;margin:0 0 2mm}.nota{font-size:8.5pt;color:#556172;margin-top:3mm}.ct td{font-size:8.8pt}
  @media screen{body{background:#e9edf2;padding:10px}.pg{background:#fff;max-width:210mm;margin:0 auto;padding:16mm 14mm;box-shadow:0 2px 10px #0002}}
  </style></head><body><div class="pg">
  <div class="top"><h1>Jornada do Cliente · ${j.ano}</h1><div><b style="font-size:13pt">${esc(c.nome)}</b> · ${esc(H.vinc)}${curvaCli(c) ? ' · Curva ' + curvaCli(c) : ''} · ${H.s.t}</div>
    <div class="sub">Operadoras: ${esc(H.ops.join(', ') || '—')} · Gestor de Relacionamento: ${esc(c.relacionamento.nome || '—')}</div>
    <div class="sub">Filtros: ${filtros.filter(Boolean).map(esc).join(' · ')}</div><div class="sub">Gerado em ${gerado} · ${cliente ? 'Versão para compartilhar com o cliente' : 'Versão interna — não compartilhar'} · ${E.length} registro(s)</div></div>
  <h2>Resumo anual</h2><div class="res">${R.map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>
  <table><thead><tr><th>Mês</th>${Object.keys(JOR_TIPO).filter(t => E.some(x => x.tipo === t)).map(t => `<th class="n">${JOR_TIPO[t]}</th>`).join('')}<th class="n">Realizados/entregues</th><th class="n">Planejados/agendados</th>${!cliente || op.cancelamentos ? '<th class="n">Cancelados/não realizados</th>' : ''}</tr></thead><tbody>
  ${meses.map(m => { const it = E.filter(x => x.mes === m); return `<tr><td>${fmtMesLongo(m)}</td>${Object.keys(JOR_TIPO).filter(t => E.some(x => x.tipo === t)).map(t => `<td class="n">${it.filter(x => x.tipo === t).length}</td>`).join('')}<td class="n">${it.filter(x => x.cat === 'realizado' || x.cat === 'entregue').length}</td><td class="n">${it.filter(x => x.cat === 'planejado' || x.cat === 'agendado').length}</td>${!cliente || op.cancelamentos ? `<td class="n">${it.filter(x => x.cat === 'cancelado' || x.cat === 'nao_realizado').length}</td>` : ''}</tr>`; }).join('')}</tbody></table>
  <div class="leg"><span><i class="sw" style="background:#eef2f7;border-left:2mm solid #173F70"></i>Realizado/entregue</span><span><i class="sw" style="border:1px dashed #8a94a3"></i>Planejado/agendado</span>${!cliente || op.cancelamentos ? '<span><i class="sw" style="border-left:2mm solid #a3aab5;border:1px solid #dce2e9"></i>Cancelado/não realizado</span>' : ''}<span>A situação de cada registro está escrita no próprio item.</span></div>
  ${omit.length ? `<p class="nota">Omitidos nesta versão para o cliente: ${omit.join(', ')}.</p>` : ''}
  ${cliente ? '<p class="nota">Não inclui custos internos, comentários restritos ou dados pessoais de respondentes.</p>' : '<p class="nota">Documento interno. Custos não são exibidos na Jornada.</p>'}
  ${contatos}
  ${tri.map((q, i) => { const it = E.filter(x => q.includes(x.mes)); return `<section class="tri"><h2>${i + 1}º trimestre de ${j.ano} · ${it.length} registro(s)</h2>${q.map(m => { const L = E.filter(x => x.mes === m); return `<div class="mes"><b>${MESES_C[+m.slice(5) - 1].toUpperCase()}</b><span>${fmtMesLongo(m)} · ${L.length}</span></div>${L.length ? L.map(linha).join('') : '<p class="vazio">Sem registros.</p>'}`; }).join('')}</section>`; }).join('')}
  </div></body></html>`;
}
function atualizarPrevia() { const f = $('#pdfPrev'); if (f) f.srcdoc = htmlPdfJornada(ui.pdfModo, ui.pdfOpc); }
function abrirPdf(modo) {
  if (modo === 'interno' ? !pode('jor_pdf_interno') : !pode('jor_pdf_cliente')) return toast('Sem permissão para este PDF.', 'err');
  ui.pdfModo = modo; ui.pdfOpc = { contatos: false, cancelamentos: false, detalhes: false };
  abrirModal({ titulo: modo === 'cliente' ? 'Prévia · PDF para o cliente' : 'Prévia · PDF interno', wide: true,
    corpo: `${modo === 'cliente' ? `<div class="pdf-op"><b>Incluir na versão do cliente (selecione explicitamente):</b> <label class="check"><input type="checkbox" data-pdfo="contatos"> Contatos e endereços</label> <label class="check"><input type="checkbox" data-pdfo="cancelamentos"> Cancelamentos e não realizações</label> <label class="check"><input type="checkbox" data-pdfo="detalhes"> Detalhes internos dos registros</label></div>` : ''}
      <p class="hint" style="margin:6px 0">Documento A4 próprio para impressão, com resumo anual e detalhamento por trimestre. Nada é enviado automaticamente: use “Imprimir / salvar em PDF” e escolha “Salvar como PDF”.</p>
      <iframe id="pdfPrev" class="pdf-prev" title="Prévia do PDF"></iframe>`,
    rodape: '<button class="btn" data-a="modal-fechar">Fechar</button><button class="btn btn-p" data-a="pdf-imprimir">Imprimir / salvar em PDF</button>' });
  atualizarPrevia();
}
Object.assign(acoesClique, {
  'jor-pdf': el => { ui.jorDD = false; abrirPdf(el.dataset.v); },
  'jor-dd': () => { ui.jorDD = !ui.jorDD; render(); },
  'pdf-imprimir': () => { const f = $('#pdfPrev'); try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { toast('A impressão não está disponível nesta visualização. Abra o arquivo do protótipo diretamente no navegador.', 'err'); } },
});
/* ---- src/17_nav_pend.js ---- */
/* ===================== Navegação adaptável ===================== */
function ajustarNav() { /* v7: navegação lateral não precisa recolher itens */ }
Object.assign(acoesClique, {
  'nav-mais': el => { const m = el.nextElementSibling, ab = m.hidden; m.hidden = !ab; el.setAttribute('aria-expanded', String(ab)); },
});
document.addEventListener('click', ev => { if (!ev.target.closest('.nav-mais')) { const m = $('.nav-mais-menu'); if (m && !m.hidden) { m.hidden = true; $('.nav-mais-btn')?.setAttribute('aria-expanded', 'false'); } } });

/* ===================== Central de Pendências: Comitês, Sinistralidade e Cadastros ===================== */
function pendOutrosModulos() {
  if (!DB || !DB.comites) return [];
  const r = [], h = hojeSP(), M = h.slice(0, 7);
  if (pode('com_ver')) DB.comites.filter(cm => !cm.retirado).forEach(cm => {
    const base = { mod: 'comites', clienteId: cm.clienteId, ref: cm.id, link: '#comite-' + cm.id, quando: fmtMes(cm.mesRef), data: cm.data || fimMes(cm.mesRef + '-01'), resp: cm.responsavel || '', ops: opsDoComite(cm), entrega: `Comitê ${fmtMesLongo(cm.mesRef).toLowerCase()}` };
    cm.encaminhamentos.filter(e => e.status !== 'concluido' && e.prazo && e.prazo < h).forEach(e => r.push({ ...base, tipo: 'Encaminhamento vencido', texto: `${e.descricao} · ${e.responsavel} · prazo ${fmtData(e.prazo)}`, ord: 1, data: e.prazo, venc: true, resp: e.responsavel || base.resp }));
    if (opIncompleta(cm)) r.push({ ...base, tipo: 'Justificativa da operadora incompleta', texto: 'Sem justificativa completa o comitê continua no denominador do cumprimento Mast.', ord: 2 });
    const aberto = !entregue(cm) && !exclusaoOpAtiva(cm) && !falhaMastAtiva(cm) && !opIncompleta(cm);
    if (aberto && (cm.mesRef < M || (cm.data && cm.data < h))) r.push({ ...base, venc: true, tipo: 'Resultado do comitê não registrado', texto: cm.data && cm.data < h ? `Data prevista ${fmtData(cm.data)} já passou.` : `Mês de referência ${fmtMesLongo(cm.mesRef).toLowerCase()} encerrado.`, ord: 3 });
    if (cm.revisao) r.push({ ...base, tipo: 'Registro importado a revisar', texto: cm.revisao.motivo, ord: 4 });
  });
  if (pode('sin_ver')) {
    DB.sinObrig.filter(o => !o.retirada).forEach(o => {
      const s = estadoSin(o), base = { mod: 'sinistro', clienteId: o.clienteId, ref: o.id, link: '#sin-' + o.id, quando: fmtMes(o.refMes), sub: nomeContrato(contr(o.contratoId)), data: s.p.data || s.marco, resp: cli(o.clienteId)?.relacionamento?.nome || '', ops: [contr(o.contratoId)?.operadoraId].filter(Boolean), entrega: `Sinistralidade ${fmtMes(o.refMes)} · ${oper(contr(o.contratoId)?.operadoraId)?.nome || ''}` };
      if (s.k === 'vencida') r.push({ ...base, venc: true, tipo: 'Prazo interno vencido', texto: `Prazo ${fmtData(s.p.data)} sem disponibilização.`, ord: 1 });
      if (s.faltaJust) r.push({ ...base, venc: true, data: s.marco, tipo: 'Justificativa faltante', texto: s.motivos.join('; '), ord: 2 });
      if (s.linearFalta) r.push({ ...base, tipo: 'Sinistro Linear não enviado', texto: `Sinistralidade ${fmtPctV(o.sinistralidade)} acima do break-even ${fmtPctV(o.breakEven)}.`, ord: 4 });
    });
    DB.contratos.filter(k => k.breakEven == null && DB.sinObrig.some(o => o.contratoId === k.id && !o.retirada && o.sinistralidade != null && o.breakEven == null)).forEach(k => r.push({ mod: 'sinistro', clienteId: k.clienteId, ref: nomeContrato(k), link: '#cadastros', cli: k.clienteId, quando: '—', data: '', ops: [k.operadoraId], entrega: `Contrato ${nomeContrato(k)}`, resp: cli(k.clienteId)?.relacionamento?.nome || '', tipo: 'Break-even não cadastrado', texto: 'Sinistro Linear não pode ser avaliado sem o break-even do contrato.', ord: 5 }));
    sequenciasPendentes().filter(x => !x.acionamento).forEach(x => r.push({ mod: 'sinistro', clienteId: x.clienteId, ref: nomeContrato(contr(x.contratoId)), link: '#sinistralidade', aba: 'recorrentes', quando: x.refs.map(fmtMes).join(', '), data: marcoSin(x.obrig[2]), venc: true, ops: [contr(x.contratoId)?.operadoraId].filter(Boolean), entrega: `Sinistralidade · ${nomeContrato(contr(x.contratoId))}`, resp: cli(x.clienteId)?.relacionamento?.nome || '', tipo: 'Acionamento do Relacionamento obrigatório', texto: 'Três referências consecutivas não regularizadas.', ord: 0 }));
  }
  if (ehAdm() || pode('cad_gerenciar')) DB.contratos.filter(k => !k.produto && k.ativo !== false).forEach(k => r.push({ mod: 'cadastros', clienteId: k.clienteId, ref: k.id, link: '#cadastros', cli: k.clienteId, quando: '—', data: '', ops: [k.operadoraId], entrega: `Contrato ${oper(k.operadoraId)?.nome || ''} · ${k.numero || 's/ nº'}`, resp: '', tipo: 'Produto do contrato a classificar', texto: 'Informe se o contrato é de Saúde ou Odonto. Nenhum produto é presumido.', ord: 3 }));
  if (ehAdm() || pode('cad_inativar')) revisoesInativacao().forEach(x => r.push({ mod: 'cadastros', clienteId: x.c.id, ref: x.x.id, link: '#cadastros', cli: x.c.id, quando: fmtData(x.i.dataEfeito), data: x.i.dataEfeito, ops: [], entrega: `${ROT_COMP[x.x.tipo]} ${x.x.id}`, resp: '', tipo: 'Compromisso futuro de cliente inativado', texto: `${ROT_COMP[x.x.tipo]}: ${descComp(x.x)}`, ord: 1 }));
  return r;
}
function abasPendencias() {
  const P = pendOutrosModulos(), n = m => P.filter(x => x.mod === m).length, t = [];
  if (pode('pend_ver')) t.push(['acoes', 'Ações de Saúde', acoesComPendencia().length]);
  if (pode('com_ver')) t.push(['comites', 'Comitês', n('comites')]);
  if (pode('sin_ver')) t.push(['sinistro', 'Sinistralidade', n('sinistro')]);
  if (ehAdm() || pode('cad_inativar')) t.push(['cadastros', 'Cadastros', n('cadastros')]);
  return t;
}
const tabsPend = tabs => tabs.length > 1 ? `<div class="tabs" role="tablist">${tabs.map(([k, t, n]) => `<button role="tab" aria-selected="${ui.pendTab === k}" class="${ui.pendTab === k ? 'on' : ''}" data-a="pend-tab" data-v="${k}">${t} <span class="tab-n">${n}</span></button>`).join('')}</div>` : '';
function paginaPendOutros(tabs) {
  const L = pendOutrosModulos().filter(x => x.mod === ui.pendTab).sort((a, b) => a.ord - b.ord || cli(a.clienteId).nome.localeCompare(cli(b.clienteId).nome));
  const tipos = [...new Set(L.map(x => x.tipo))];
  return `<div class="ah-head"><div><h1 class="pg-t">Pendências</h1><p class="pc-sum">${L.length} ${L.length === 1 ? 'pendência' : 'pendências'} em ${tabs.find(t => t[0] === ui.pendTab)?.[1]}</p></div></div>${tabsPend(tabs)}
    ${L.length ? tipos.map(t => `<section class="pc-group"><h2>${esc(t)} <span class="n">${L.filter(x => x.tipo === t).length}</span></h2><div class="panel"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Cliente</th><th>Registro</th><th>Referência</th><th>Detalhe</th><th class="act"></th></tr></thead><tbody>
      ${L.filter(x => x.tipo === t).map(x => `<tr><td><b>${esc(cli(x.clienteId)?.nome)}</b></td><td>${esc(x.ref)}${x.sub ? `<div class="l2">${esc(x.sub)}</div>` : ''}</td><td class="nowrap">${esc(x.quando)}</td><td>${esc(x.texto)}</td><td class="act"><a class="btn btn-sm" href="${x.link}" ${x.cli ? `data-a="pend-cli" data-id="${x.cli}"` : x.aba ? `data-a="pend-aba" data-v="${x.aba}"` : ''}>Abrir</a></td></tr>`).join('')}</tbody></table></div></div></section>`).join('')
      : '<div class="panel empty" style="margin-top:16px"><b>Nenhuma pendência aberta neste módulo.</b></div>'}`;
}
Object.assign(acoesClique, {
  'pend-tab': el => { ui.pendTab = el.dataset.v; render(); },
  'pend-cli': el => { ui.cadTab = 'clientes'; ui.cadCliente = el.dataset.id; },
  'pend-aba': el => { if (!ui.sin) ui.sin = sinPadrao(); ui.sin.tab = el.dataset.v; },
});
/* ---- src/18_csat_acao.js ---- */
/* ===================== Notas de CSAT dentro da ação (v6.2) ===================== */
/* As notas vêm da pesquisa do Mast Digital (Pivot BI). Aqui o usuário vê e vincula as respostas sugeridas para a ação,
   no encerramento e na consulta, sem precisar procurar a tela de revisão. */
function respostasSugeridasAcao(a) {
  return (DB.csatRespostas || []).filter(r => !r.acaoId && !r.excluida && !r.teste && r.d.notaStatus === 'valida' && sugerirAcoes(r.d).some(s => s.id === a.id));
}
const csatAguardandoTotal = () => (DB.csatRespostas || []).filter(r => !r.acaoId && !r.excluida && !r.teste).length;
function irVincularCsat() { ui.indTab = 'csat'; ui.csatView = 'revisao'; ui.csatRev = { filtro: 'aguardando', lote: '', publico: '', q: '', pag: 1 }; ir('avaliacoes'); }
function linhasVinculadas(a) {
  return Object.keys(CSAT_PUB).map(pub => { const rs = (DB.csatRespostas || []).filter(r => r.acaoId === a.id && r.publico === pub && respValidaVinculada(r)); return { pub, n: rs.length, media: rs.length ? rs.reduce((s, r) => s + r.d.nota, 0) / rs.length : null }; });
}
function blocoCsatAcao(a, modo) {
  if (!pode('csat_ver')) return '';
  const vinc = linhasVinculadas(a), sug = pode('csat_detalhe') ? respostasSugeridasAcao(a) : [], rev = pode('csat_revisar'), enc = modo === 'enc';
  const flag = { rh: a.realizacao?.csatRH ?? ui.enc?.csatRH, esp: a.realizacao?.csatEspectadores ?? ui.enc?.csatEspectadores };
  const res = vinc.map(v => `<div class="cs-pub"><span>${v.pub === 'rh' ? 'RH contratante' : 'Espectadores'}</span><b>${v.n ? fmtMedia(v.media) : '—'}</b><small>${v.n ? `${v.n} ${v.n === 1 ? 'nota vinculada' : 'notas vinculadas'}` : flag[v.pub] === true ? 'pesquisa enviada · nenhuma nota vinculada' : flag[v.pub] === false ? 'pesquisa não enviada' : 'nenhuma nota vinculada'}</small></div>`).join('');
  const tabela = sug.length ? `<p class="cs-t">${sug.length} ${sug.length === 1 ? 'resposta importada parece ser' : 'respostas importadas parecem ser'} desta ação. ${rev ? (enc ? 'Marque as que devem ser vinculadas; o vínculo é gravado ao salvar a realização.' : 'Confirme o vínculo de cada uma.') : 'Peça a quem revisa avaliações para confirmar o vínculo.'}</p>
    <div class="tbl-wrap"><table class="tbl"><thead><tr>${rev && enc ? '<th class="act"></th>' : ''}<th>Público</th><th>Empresa informada</th><th>Data do evento</th><th class="num">Nota</th><th>Ação informada</th>${rev && !enc ? '<th class="act"></th>' : ''}</tr></thead><tbody>
    ${sug.map(r => `<tr>${rev && enc ? `<td class="act"><input type="checkbox" data-csv="${r.id}" aria-label="Vincular resposta ${esc(r.respostaId)}" ${ui.encVinc?.has(r.id) ? 'checked' : ''}></td>` : ''}<td>${CSAT_PUB[r.publico]}</td><td>${esc(r.d.empresa)}</td><td>${r.d.dataEvento ? fmtData(r.d.dataEvento) : '—'}</td><td class="num"><b>${r.d.nota}</b></td><td class="small">${esc(r.d.acaoTxt || '—')}</td>${rev && !enc ? `<td class="act"><button class="btn btn-sm btn-p" data-a="csa-vinc" data-id="${r.id}">Vincular</button></td>` : ''}</tr>`).join('')}</tbody></table></div>`
    : `<p class="cs-t muted">${(DB.csatRespostas || []).length ? 'Nenhuma resposta importada corresponde a esta ação (mesmo cliente e data até 3 dias de diferença).' : 'Nenhuma avaliação foi importada ainda neste navegador.'} As notas vêm da pesquisa do Mast Digital: exporte com “Exportar (pivot BI)” e importe aqui.</p>`;
  const ag = csatAguardandoTotal();
  const botoes = `${pode('csat_importar') ? '<button class="btn btn-sm" data-a="csa-importar">Importar avaliações</button>' : ''}${pode('csat_detalhe') ? `<button class="btn btn-sm btn-g" data-a="csa-ir-vincular">Vincular avaliações${ag ? ` (${ag} aguardando)` : ''}</button>` : ''}`;
  return `<section class="cs-box" aria-label="Notas de CSAT"><div class="cs-h"><h3>Notas de CSAT desta ação</h3><div class="actions">${botoes}</div></div><div class="cs-pubs">${res}</div>${tabela}</section>`;
}
function vincularSelecionadasEnc(a) {
  if (!ui.encVinc || !ui.encVinc.size || !pode('csat_revisar')) return 0;
  let n = 0; const em = new Date().toISOString(), ok = new Set(respostasSugeridasAcao(a).map(r => r.id));
  ui.encVinc.forEach(id => { const r = byId(DB.csatRespostas, id); if (!r || r.acaoId || !ok.has(id)) return; r.acaoId = a.id; r.hist.push({ em, por: usr().nome, tipo: 'Vínculo', texto: `Vinculada a ${a.id} no registro da realização.` }); if (r.d.empresa) DB.csatMapaEmpresas[norm(r.d.empresa)] = a.clienteId; n++; });
  ui.encVinc = null; if (n) a.historico.push({ em, por: usr().nome, tipo: 'CSAT', texto: `${n} ${n === 1 ? 'nota vinculada' : 'notas vinculadas'} no registro da realização.` });
  return n;
}
/* Abas internas de Avaliações / CSAT de Ações: deixam “Vincular avaliações” sempre visível. */
function subTabsCsat() {
  const ag = csatAguardandoTotal(), t = [['resumo', 'Resultados']];
  if (pode('csat_detalhe')) t.push(['revisao', `Vincular e revisar${ag ? ` <span class="tab-n">${ag}</span>` : ''}`]);
  if (pode('csat_importar')) t.push(['importar', 'Importar']);
  if (pode('csat_detalhe')) t.push(['lotes', 'Histórico de importações']);
  return `<div class="subtabs" role="tablist">${t.map(([k, x]) => `<button role="tab" aria-selected="${ui.csatView === k}" class="${ui.csatView === k ? 'on' : ''}" data-a="csat-view" data-v="${k}">${x}</button>`).join('')}</div>`;
}
Object.assign(acoesClique, {
  'csa-importar': () => { if (!xlsxOk()) return toast('Importação indisponível: a biblioteca de planilhas não foi carregada.', 'err'); ui.indTab = 'csat'; ui.csatView = 'importar'; ui.csatImp = null; ir('avaliacoes'); },
  'csa-ir-vincular': () => irVincularCsat(),
  'csa-vinc': el => { modalVincular(el.dataset.id); ui.vinc.sel = rotaAtual().id; renderVinc(); },
});
document.addEventListener('change', ev => { const t = ev.target; if (t.dataset.csv) { ui.encVinc = ui.encVinc || new Set(); t.checked ? ui.encVinc.add(t.dataset.csv) : ui.encVinc.delete(t.dataset.csv); } });
/* ---- src/19_sin_cards.js ---- */
/* ===================== Sinistralidade em cards por cliente (v6.2) ===================== */
/* Cada cliente vira um card com as obrigações em aberto. Quando a obrigação é preenchida e finalizada,
   ela sai do card e vai para o histórico do cliente (arquivada), sem deixar de contar nos indicadores. */
function etapasSin(o) {
  const s = estadoSin(o), amil = s.amil;
  const st = [
    { k: 'bases', t: 'Bases', ok: amil || o.bases === 'completas', det: amil ? 'Amil: não depende das bases' : BASES_SIN[o.bases] + (o.dataBasesCompletas ? ' · ' + fmtData(o.dataBasesCompletas) : '') },
    { k: 'dados', t: 'Dados', ok: !!o.competencia && o.sinistralidade != null, det: [o.competencia ? 'competência ' + fmtMes(o.competencia) : 'competência pendente', o.sinistralidade != null ? fmtPctV(o.sinistralidade) : 'sinistralidade pendente'].join(' · ') },
    { k: 'envio', t: 'Disponibilizado', ok: !!s.e, det: s.e ? `${fmtData(s.e.data)} · ${CANAIS_SIN[s.e.canal]}` : s.p.data ? 'prazo ' + fmtData(s.p.data) : 'prazo não iniciado' },
    { k: 'fech', t: 'Fechamento', ok: !!s.e && (!s.justObrig || !!o.justificativa) && (!s.linearExig || o.linear?.enviado != null) && !s.beFalta,
      det: [s.justObrig ? (o.justificativa ? 'justificada' : 'justificativa pendente') : '', s.linearExig ? (o.linear?.enviado === true ? 'Sinistro Linear enviado' : o.linear?.enviado === false ? 'Linear: não enviado' : 'Linear: informar') : '', s.beFalta ? 'break-even não cadastrado' : ''].filter(Boolean).join(' · ') || 'nada pendente' },
  ];
  return { st, s, feitas: st.filter(x => x.ok).length, final: st.every(x => x.ok) };
}
const finalizadaSin = o => etapasSin(o).final;
function trilhaSin(E, grande) {
  return `<ol class="sn-trilha ${grande ? 'g' : ''}" aria-label="Etapas: ${E.feitas} de 4 concluídas">${E.st.map(x => `<li class="${x.ok ? 'ok' : ''}" title="${esc(x.t + ': ' + x.det)}"><span class="sn-dot">${x.ok ? '✓' : ''}</span><span class="sn-et">${x.t}</span>${grande ? `<span class="sn-det">${esc(x.det)}</span>` : ''}</li>`).join('')}</ol>`;
}
function miniObrig(o) {
  const E = etapasSin(o), s = E.s, [txt, cls] = EST_SIN[s.k];
  return `<a class="sn-ob" href="#sin-${o.id}"><div class="sn-ob-h"><b>${fmtMes(o.refMes)}</b><span class="muted small">${esc(oper(contr(o.contratoId)?.operadoraId)?.nome || '')}</span><span class="badge ${cls}">${txt}</span></div>
    ${trilhaSin(E)}<div class="sn-ob-f">${s.p.data && !s.e ? `Prazo ${fmtData(s.p.data)}` : s.e ? `Enviado ${fmtData(s.e.data)}` : 'Aguardando bases completas'}${s.faltaJust ? ' · <b class="tx-warn">justificar</b>' : ''}${s.linearFalta ? ' · <b class="tx-warn">Sinistro Linear</b>' : ''}</div></a>`;
}
function telaCardsSin() {
  const f = ui.sin, L = DB.sinObrig.filter(o => sinNoFiltro(o, f)), q = norm(f.q);
  const porCli = {}; L.forEach(o => (porCli[o.clienteId] = porCli[o.clienteId] || []).push(o));
  const cls = Object.keys(porCli).map(cliente).filter(c => c && (!q || norm(c.nome).includes(q))).sort((a, b) => a.nome.localeCompare(b.nome));
  const info = cls.map(c => { const ab = porCli[c.id].filter(o => !finalizadaSin(o)).sort((a, b) => a.refMes.localeCompare(b.refMes)); return { c, ab, arq: porCli[c.id].length - ab.length, crit: ab.some(o => { const s = estadoSin(o); return s.k === 'vencida' || s.faltaJust; }) }; });
  const ativos = info.filter(x => x.ab.length).sort((a, b) => (b.crit - a.crit) || a.c.nome.localeCompare(b.c.nome)), emDia = info.filter(x => !x.ab.length);
  const card = x => { const si = sinaisCliente(x.c.id, ui.sin), seq = sequenciasPendentes(ui.sin).some(z => z.clienteId === x.c.id && !z.acionamento);
    return `<article class="sn-card ${x.crit ? 'crit' : ''}"><header><div><h3>${esc(x.c.nome)}</h3><span class="muted small">${badgeCurva(curvaCli(x.c))} ${contratosCli(x.c.id).length} contrato(s)</span></div>
      <div class="sn-chips">${si.vencidas ? `<span class="badge st-cancelada-err">${si.vencidas} atrasado(s)</span>` : ''}${si.faltaJust ? `<span class="badge st-pendente">${si.faltaJust} a justificar</span>` : ''}${si.aguardando ? `<span class="badge st-precificacao">${si.aguardando} aguardando operadora</span>` : ''}${seq ? '<span class="badge st-cancelada-err">Acionar Relacionamento</span>' : ''}</div></header>
      <div class="sn-obs">${x.ab.map(miniObrig).join('')}</div>
      <footer><span>${x.arq ? `${x.arq} finalizada(s) arquivada(s) no período` : 'Nenhuma finalizada no período'}</span><button class="linkbtn" data-a="sn-hist" data-id="${x.c.id}">Histórico do cliente</button></footer></article>`; };
  return `<div class="sn-sum">${[['Clientes com pendências', ativos.length], ['Obrigações em aberto', ativos.reduce((s, x) => s + x.ab.length, 0)], ['Finalizadas e arquivadas', info.reduce((s, x) => s + x.arq, 0)], ['Clientes em dia', emDia.length]].map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>
    ${ativos.length ? `<div class="sn-grid">${ativos.map(card).join('')}</div>` : '<div class="panel empty" style="margin-top:14px"><b>Nenhuma obrigação em aberto para estes filtros.</b></div>'}
    ${emDia.length ? `<details class="sn-arq" ${ativos.length ? '' : 'open'}><summary>Clientes em dia — tudo finalizado e arquivado no período (${emDia.length})</summary><div class="sn-mini">${emDia.map(x => `<button class="sn-mini-c" data-a="sn-hist" data-id="${x.c.id}"><b>${esc(x.c.nome)}</b><span>${x.arq} finalizada(s) · ver histórico</span></button>`).join('')}</div></details>` : ''}
    <p class="rule-note" style="margin-top:12px">Uma obrigação é arquivada quando as quatro etapas estão concluídas: bases (exceto Amil), dados (competência e sinistralidade), disponibilização e fechamento (justificativa e Sinistro Linear, quando exigidos). Arquivar não muda os indicadores.</p>`;
}
const cliente = id => cli(id);
function modalHistCliSin(cid) {
  const c = cli(cid), L = DB.sinObrig.filter(o => o.clienteId === cid && !o.retirada).sort((a, b) => b.refMes.localeCompare(a.refMes));
  const fin = L.filter(finalizadaSin), ab = L.filter(o => !finalizadaSin(o)), ac = DB.sinAcion.filter(a => a.clienteId === cid);
  abrirModal({ titulo: `Histórico de sinistralidade · ${esc(c.nome)}`, wide: true, corpo: `<div class="sn-sum">${[['Finalizadas (arquivadas)', fin.length], ['Em aberto', ab.length], ['No prazo', fin.filter(o => estadoSin(o).k === 'no_prazo').length], ['Antecipadas', L.filter(o => estadoSin(o).antecipado).length]].map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>
    <ol class="sn-tl">${L.map(o => { const E = etapasSin(o), s = E.s; return `<li class="${E.final ? 'fin' : 'ab'}"><div class="sn-tl-h"><b>${fmtMesLongo(o.refMes)}</b> · ${esc(nomeContrato(contr(o.contratoId)))} <span class="badge ${EST_SIN[s.k][1]}">${EST_SIN[s.k][0]}</span>${E.final ? '<span class="tag">arquivada</span>' : '<span class="tag">em aberto</span>'}</div>
      <div class="small muted">${[o.competencia ? 'Competência ' + fmtMes(o.competencia) : '', o.sinistralidade != null ? 'Sinistralidade ' + fmtPctV(o.sinistralidade) : '', s.e ? `Disponibilizado em ${fmtData(s.e.data)} (${CANAIS_SIN[s.e.canal]})${s.antecipado ? ', antecipado' : ''}` : '', o.justificativa ? 'Justificativa: ' + JUST_SIN[o.justificativa.motivo] : '', o.linear?.enviado === true ? 'Sinistro Linear enviado' : ''].filter(Boolean).join(' · ')}</div>
      <a class="small" href="#sin-${o.id}" data-a="modal-fechar">${o.id} · abrir</a></li>`; }).join('')}</ol>
    ${ac.length ? `<h3 class="ig-h">Acionamentos do Relacionamento</h3><ul class="hist">${ac.map(a => `<li>${fmtData(a.data)} · ${esc(a.profissional)} · ${ACION_SIT[a.situacao]}: ${esc(a.acao)}</li>`).join('')}</ul>` : ''}`, rodape: '<button class="btn" data-a="modal-fechar">Fechar</button>' });
}
Object.assign(acoesClique, {
  'sn-modo': el => { ui.sin.modo = el.dataset.v; render(); },
  'sn-hist': el => modalHistCliSin(el.dataset.id),
});
/* ---- src/20_graficos.js ---- */
/* ===================== Gráficos SVG reutilizáveis (tela e relatórios) ===================== */
const COR = { azul: '#173F70', prof: '#102F55', turq: '#10BDD0', cinza: '#9AA4B2', claro: '#C9D4E1', ok: '#2E8B57', warn: '#D9962B', err: '#C0392B', meta: '#C0392B', roxo: '#7A62B8' };
const fmtN = v => Number(v).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
/* Barras verticais (simples ou empilhadas). series: [{nome, cor, valores:[...]}], rotulos: [...] */
function gBarras({ rotulos, series, W = 480, H = 220, fmt = fmtN, titulo = '', parciais = [], total = true }) {
  const L = 34, R = 10, T = 22, B = 30, n = rotulos.length || 1;
  const tot = rotulos.map((_, i) => series.reduce((s, x) => s + (Number(x.valores[i]) || 0), 0));
  const hi = Math.max(1, ...tot), step = niceStep(hi), top = Math.ceil(hi / step) * step;
  const y = v => T + (H - T - B) * (1 - v / top), gw = (W - L - R) / n, bw = Math.min(34, gw * 0.62);
  const ticks = []; for (let v = 0; v <= top + 1e-9; v += step) ticks.push(v);
  let bars = '';
  rotulos.forEach((r, i) => { let acc = 0; const x = L + gw * i + (gw - bw) / 2;
    series.forEach(s => { const v = Number(s.valores[i]) || 0; if (!v) return; bars += `<rect x="${x}" y="${y(acc + v)}" width="${bw}" height="${y(acc) - y(acc + v)}" fill="${s.cor}" rx="2"><title>${esc(r)} · ${esc(s.nome)}: ${fmt(v)}</title></rect>`; acc += v; });
    if (total && tot[i]) bars += `<text x="${x + bw / 2}" y="${y(tot[i]) - 5}" font-size="11" text-anchor="middle" font-weight="600" fill="#172B45">${fmt(tot[i])}</text>`; });
  return `<svg class="gr" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(titulo)}: ${rotulos.map((r, i) => `${r} ${fmt(tot[i])}`).join('; ')}">
    ${ticks.map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#EDF1F6"/><text x="${L - 6}" y="${y(v) + 4}" font-size="10.5" text-anchor="end" fill="#62748B">${fmt(v)}</text>`).join('')}
    ${bars}${rotulos.map((r, i) => `<text x="${L + gw * i + gw / 2}" y="${H - 12}" font-size="10.5" text-anchor="middle" fill="#3F4F66">${esc(r)}</text>${parciais.includes(i) ? `<text x="${L + gw * i + gw / 2}" y="${H - 1}" font-size="9" text-anchor="middle" fill="#8696AA">parcial</text>` : ''}`).join('')}</svg>`;
}
function niceStep(hi) { const raw = hi / 4, p = Math.pow(10, Math.floor(Math.log10(raw || 1))), m = raw / p; return Math.max(1, (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p); }
/* Barras horizontais com rótulo e valor. itens: [{t, v, cor?, s?}] */
function gBarrasH(itens, { fmt = fmtN, max } = {}) {
  const L = itens.filter(x => x.v > 0 || x.forcar); if (!L.length) return '<p class="muted small">Sem registros no período.</p>';
  const hi = max || Math.max(...L.map(x => x.v), 1);
  return `<ul class="hbars">${L.map(x => `<li><span class="hb-t" title="${esc(x.t)}">${esc(x.t)}</span><span class="hb-b"><i style="width:${Math.max(2, x.v / hi * 100)}%;background:${x.cor || COR.azul}"></i></span><span class="hb-v">${fmt(x.v)}${x.s ? `<small>${x.s}</small>` : ''}</span></li>`).join('')}</ul>`;
}
const legenda = itens => `<div class="gleg">${itens.map(([t, c, tipo]) => `<span><i class="${tipo || 'sq'}" style="${tipo === 'tr' ? `border-color:${c}` : `background:${c}`}"></i>${t}</span>`).join('')}</div>`;
/* Linha mensal com meta por ano, pontos por situação e séries não comparáveis separadas. */
function gLinhaInd(k, S, { W = 360, H = 220, todos = false } = {}) {
  const umAno = new Set(S.map(s => s.m.slice(0, 4))).size === 1, curto = S.length > 6 && W / S.length < 48, rot = (m, i) => !curto ? fmtMes(m) : MESES_C[+m.slice(5) - 1] + (!umAno && (m.endsWith('-01') || i === 0) ? '/' + m.slice(2, 4) : '');
  const mostra = (s, i) => todos || W / S.length >= 40 || i === S.length - 1 || s.sit === 'nao_atingida';
  const pct = IND_ESTR[k].esc === 'pct', lo = pct ? 0 : 1, hi = pct ? 100 : 5, L = 40, R = 12, T = 20, B = 32;
  const ticks = pct ? [0, 25, 50, 75, 100] : [1, 2, 3, 4, 5];
  const y = v => T + (H - T - B) * (1 - (v - lo) / (hi - lo)), gw = (W - L - R) / Math.max(1, S.length), x = i => L + gw * i + gw / 2;
  const caminho = filtro => { let d = '', ab = false; S.forEach((s, i) => { if (s.v == null || !filtro(s)) { ab = false; return; } d += `${ab ? 'L' : 'M'}${x(i).toFixed(1)} ${y(s.v).toFixed(1)}`; ab = true; }); return d; };
  const dC = caminho(s => s.sit !== 'nao_comparavel'), dN = caminho(s => s.sit === 'nao_comparavel'), h = hojeSP().slice(0, 7);
  const ponto = (s, i) => { if (s.v == null) return `<text x="${x(i)}" y="${y(lo) - 6}" font-size="9.5" text-anchor="middle" fill="#8696AA"><title>${fmtMesLongo(s.m)}: sem medição</title>–</text>`;
    const nc = s.sit === 'nao_comparavel', abx = s.sit === 'nao_atingida', fill = s.sit === 'atingida' ? COR.azul : '#fff', st = nc ? COR.cinza : abx ? COR.err : COR.azul;
    return `<circle cx="${x(i)}" cy="${y(s.v)}" r="4.5" fill="${fill}" stroke="${st}" stroke-width="2"><title>${fmtMesLongo(s.m)}: ${fmtInd(k, s.v)} · ${SIT_IND[s.sit][0]} · ${esc(s.base)}</title></circle>
      ${mostra(s, i) ? `<text x="${x(i)}" y="${y(s.v) - 9}" font-size="10.5" text-anchor="middle" font-weight="600" fill="${nc ? '#8696AA' : abx ? '#992B2B' : '#172B45'}">${pct ? Math.round(s.v) + '%' : fmtNota(s.v)}</text>` : ''}`; };
  return `<svg class="gr" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(IND_ESTR[k].t)}: ${S.map(s => `${fmtMes(s.m)} ${s.v == null ? 'sem medição' : fmtInd(k, s.v)} (${SIT_IND[s.sit][0]})`).join('; ')}">
    ${ticks.map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#EDF1F6"/><text x="${L - 6}" y="${y(v) + 4}" font-size="10.5" text-anchor="end" fill="#62748B">${pct ? v + '%' : v}</text>`).join('')}
    ${S.map((s, i) => s.meta ? `<line x1="${L + gw * i}" x2="${L + gw * (i + 1)}" y1="${y(s.meta.meta)}" y2="${y(s.meta.meta)}" stroke="${COR.meta}" stroke-width="1.6" stroke-dasharray="5 4"/>` : '').join('')}
    ${dN ? `<path d="${dN}" fill="none" stroke="${COR.cinza}" stroke-width="1.8" stroke-dasharray="2 3"/>` : ''}${dC ? `<path d="${dC}" fill="none" stroke="${COR.azul}" stroke-width="2.4"/>` : ''}
    ${S.map(ponto).join('')}
    ${S.map((s, i) => `<text x="${x(i)}" y="${H - 14}" font-size="10" text-anchor="middle" fill="#3F4F66">${rot(s.m, i)}</text>${s.m === h ? `<text x="${x(i)}" y="${H - 3}" font-size="9" text-anchor="middle" fill="#8696AA">parcial</text>` : ''}`).join('')}</svg>`;
}
/* ---- src/20b_resultados.js ---- */
/* ===================== Resultados da Medicina Preventiva (página única de Indicadores, v7) ===================== */
const PER_OPC = [['mes', 'Mês'], ['trim', 'Trimestre'], ['ano', 'Ano'], ['custom', 'Personalizado']];
function resPadrao() { const M = hojeSP().slice(0, 7); return { per: 'ano', ref: M, mesDe: M.slice(0, 4) + '-01', mesAte: M, clienteId: '', unidadeId: '', curva: '', operadoraId: '', produto: '', mais: false }; }
function aplicarPer(r) {
  const atual = hojeSP().slice(0, 7), y = r.ref.slice(0, 4), mi = +r.ref.slice(5) - 1, cap = m => (m > atual ? atual : m);
  if (r.per === 'mes') { r.mesDe = r.mesAte = r.ref; }
  if (r.per === 'trim') { const q = Math.floor(mi / 3) * 3; r.mesDe = `${y}-${pad(q + 1, 2)}`; r.mesAte = cap(`${y}-${pad(q + 3, 2)}`); }
  if (r.per === 'ano') { r.mesDe = `${y}-01`; r.mesAte = cap(`${y}-12`); }
  if (r.mesAte < r.mesDe) r.mesAte = r.mesDe;
}
const resF = () => { const r = ui.res; return { mesDe: r.mesDe, mesAte: r.mesAte, clienteId: r.clienteId, unidadeId: r.unidadeId, curva: r.curva, operadoraId: r.operadoraId, produto: r.produto || '' }; };
function rotuloPer(r) {
  const parcial = r.mesAte === hojeSP().slice(0, 7);
  const base = r.per === 'mes' ? fmtMesLongo(r.mesAte) : r.per === 'trim' ? `${Math.floor((+r.mesDe.slice(5) - 1) / 3) + 1}º trimestre de ${r.mesDe.slice(0, 4)}` : r.per === 'ano' ? `Ano de ${r.mesDe.slice(0, 4)}` : `${fmtMes(r.mesDe)} a ${fmtMes(r.mesAte)}`;
  return `${base}${r.per !== 'mes' && r.per !== 'custom' ? ` (${fmtMes(r.mesDe)} a ${fmtMes(r.mesAte)})` : ''}${parcial ? ' · mês final parcial' : ''}`;
}
function chipsRes(r) {
  const c = []; if (r.unidadeId) c.push(['unidadeId', 'Unidade: ' + uni(r.unidadeId)?.nome]); if (r.curva) c.push(['curva', 'Classificação: ' + r.curva]); if (r.operadoraId) c.push(['operadoraId', 'Operadora: ' + oper(r.operadoraId)?.nome]); if (r.produto) c.push(['produto', 'Produto: ' + (PRODUTOS[r.produto] || 'a classificar')]);
  return c;
}
function filtrosResultados() {
  const r = ui.res, us = DB.unidades.filter(u => !r.clienteId || u.clienteId === r.clienteId), chips = chipsRes(r);
  return `<section class="fbar" aria-label="Filtros">
    <div class="seg" role="group" aria-label="Período">${PER_OPC.map(([k, t]) => `<button data-a="rs-per" data-v="${k}" class="${r.per === k ? 'on' : ''}" aria-pressed="${r.per === k}">${t}</button>`).join('')}</div>
    ${r.per === 'custom' ? `<div class="fld f-date"><label for="rs_de" class="sr">Mês inicial</label><input type="month" class="inp" id="rs_de" data-rs="mesDe" value="${r.mesDe}" max="${hojeSP().slice(0, 7)}"></div><span class="muted">a</span><div class="fld f-date"><label for="rs_ate" class="sr">Mês final</label><input type="month" class="inp" id="rs_ate" data-rs="mesAte" value="${r.mesAte}"></div>`
      : `<div class="per-nav"><button class="btn btn-g btn-sm" data-a="rs-nav" data-v="-1" aria-label="Período anterior">‹</button><b>${r.per === 'mes' ? fmtMesLongo(r.ref) : r.per === 'trim' ? `${Math.floor((+r.ref.slice(5) - 1) / 3) + 1}º tri/${r.ref.slice(2, 4)}` : r.ref.slice(0, 4)}</b><button class="btn btn-g btn-sm" data-a="rs-nav" data-v="1" aria-label="Próximo período" ${r.mesAte >= hojeSP().slice(0, 7) ? 'disabled' : ''}>›</button></div>`}
    <div class="fld" style="width:240px"><label for="rs_cli" class="sr">Cliente</label><select class="inp" id="rs_cli" data-rs="clienteId">${opts(cliOpts(), r.clienteId, 'Todos os clientes')}</select></div>
    <button class="btn ${chips.length ? 'btn-on' : ''}" data-a="rs-mais" aria-expanded="${r.mais}">${IC_FILTRO}Mais filtros${chips.length ? ` <span class="tab-n">${chips.length}</span>` : ''}</button>
    ${r.clienteId || chips.length || r.per !== 'ano' ? '<button class="btn btn-g" data-a="rs-limpar">Limpar</button>' : ''}
    ${r.mais ? `<div class="fbar-mais"><div class="fld" style="width:220px"><label for="rs_uni">Unidade</label><select class="inp" id="rs_uni" data-rs="unidadeId">${opts(us.map(u => [u.id, (r.clienteId ? '' : cli(u.clienteId)?.nome + ' — ') + u.nome]), r.unidadeId, 'Todas')}</select></div>
      <div class="fld" style="width:160px"><label for="rs_curva">Classificação</label><select class="inp" id="rs_curva" data-rs="curva">${opts(CURVAS, r.curva, 'Todas')}</select></div>
      <div class="fld" style="width:180px"><label for="rs_op">Operadora</label><select class="inp" id="rs_op" data-rs="operadoraId">${opts(DB.operadoras.map(o => [o.id, o.nome]), r.operadoraId, 'Todas')}</select></div>
      <div class="fld" style="width:180px"><label for="rs_prod">Produto</label><select class="inp" id="rs_prod" data-rs="produto">${opts([['saude', 'Saúde'], ['odonto', 'Odonto'], ['sem', 'Produto a classificar']], r.produto || '', 'Saúde e Odonto')}</select></div></div>` : ''}
    ${chips.length ? `<div class="chipsbar">${chips.map(([k, t]) => `<span class="fchip"><span>${esc(t)}</span><button data-a="rs-rem" data-k="${k}" aria-label="Remover filtro ${esc(t)}">×</button></span>`).join('')}</div>` : ''}
  </section>`;
}
/* ----- Cartões estratégicos ----- */
function baseCurta(k, x) { if (x.v == null && !x.n) return 'nenhum registro medido'; if (k === 'csatAcoes') return `${x.n} ${x.n === 1 ? 'resposta' : 'respostas'} do RH`; if (k === 'csatCom') return `${x.n} ${x.n === 1 ? 'comitê avaliado' : 'comitês avaliados'}`; return `${x.s.noPrazo.length} de ${x.s.medidos.length} relatórios elegíveis`; }
function naoAplica(k, f) { const n = []; if (k === 'csatAcoes' && f.operadoraId) n.push('Operadora'); if (k === 'csatAcoes' && f.produto) n.push('Produto'); if (k === 'sinPrazo' && f.unidadeId && !DB.sinObrig.some(o => o.unidadeId)) n.push('Unidade'); return n; }
function cardEstrategico(k, f) {
  const R = resumoInd(k, f), a = R.atual, meta = metaDe(k, a.m.slice(0, 4)), na = naoAplica(k, f), sit = SIT_IND[a.sit];
  return `<article class="kc">
    <div class="kc-h"><h3>${IND_ESTR[k].t.replace('Disponibilização dos Relatórios de Sinistralidade no prazo', 'Sinistralidade disponibilizada no prazo')}</h3>${na.length ? `<span class="na-chip">${na.join(', ')}: não se aplica</span>` : ''}</div>
    <div class="kc-v ${a.v == null ? 'vazio' : ''}">${a.v == null ? 'Sem medição' : fmtInd(k, a.v)}</div>
    <div class="kc-c">Competência ${fmtMesLongo(a.m).toLowerCase()}${R.parcial ? ' · parcial' : ''}</div>
    <div class="kc-m"><span>Meta ${a.m.slice(0, 4)}: <b>${meta ? fmtMetaInd(k, meta) : 'sem meta definida'}</b></span>${a.sit !== 'sem' ? `<span class="badge ${sit[1]}">${sit[0]}</span>` : ''}</div>
    <dl class="kc-d"><div><dt>Base</dt><dd>${baseCurta(k, a)}</dd></div><div><dt>Meses na meta</dt><dd><b>${R.medidos ? `${R.naMeta} de ${R.medidos}` : '—'}</b> ${R.medidos ? (R.medidos === 1 ? 'mês medido' : 'meses medidos') : 'sem meses comparáveis'}</dd></div></dl>
    ${a.v == null && R.ult ? `<p class="kc-u">Último resultado disponível: ${fmtInd(k, R.ult.v)} (${fmtMes(R.ult.m)})</p>` : ''}
    <a class="btn btn-p kc-a" href="#indicador-${k}">Analisar indicador</a></article>`;
}
function painelEvolucao(k, f) {
  const R = resumoInd(k, f), pct = IND_ESTR[k].esc === 'pct';
  return `<section class="evo"><div class="evo-h"><h3>${k === 'csatAcoes' ? 'CSAT Ações — RH' : k === 'csatCom' ? 'CSAT Comitês' : 'Sinistralidade no prazo'}</h3><span>${pct ? '% no prazo' : 'nota média (1 a 5)'}</span></div>
    ${gLinhaInd(k, R.S)}<p class="evo-x">${R.S.length ? `${fmtMes(R.S[0].m)} a ${fmtMes(R.S[R.S.length - 1].m)} · – sem medição` : ''}</p>${legenda([['Na meta', COR.azul, 'ci'], ['Abaixo da meta', COR.err, 'tr'], ['Meta do ano', COR.meta, 'ln'], ...(R.naoComp ? [['Série anterior, não comparável', COR.cinza, 'tr']] : [])])}</section>`;
}
/* ----- Bloco operacional ----- */
const kpi4 = itens => `<div class="kpis">${itens.map(([l, v, s]) => `<div class="kpi"><span>${l}</span><b>${v}</b>${s ? `<small>${s}</small>` : ''}</div>`).join('')}</div>`;
const parciaisIdx = ms => ms.map((m, i) => m === hojeSP().slice(0, 7) ? i : -1).filter(i => i >= 0);
function secaoAcoes(f) {
  const fa = fAcoes(f), L = filtrarInd(fa), ms = mesesDoFiltro(f), real = L.filter(a => a.status === 'realizada');
  const ag = L.filter(a => a.status === 'agendada').length, pl = L.filter(a => PRE_AGENDA.includes(a.status)).length;
  const part = real.reduce((s, a) => s + (Number(a.realizacao?.participantes) || 0), 0), cc = calcCancelCliente(f);
  const porMes = ms.map(m => real.filter(a => dataRef(a).slice(0, 7) === m)), fin = pode('ind_financeiros');
  const SOL = [...Object.entries(SOLIC_CANC), ['', 'Não classificado']].map(([k, t]) => ({ t, v: cc.canc.filter(a => (a.cancelamento?.solicitante || '') === k).length, cor: k === 'cliente' ? COR.warn : COR.cinza }));
  const porProf = DB.profissionais.map(p => ({ p, n: real.filter(a => a.profissionais.includes(p.id)) })).filter(x => x.n.length).sort((a, b) => b.n.length - a.n.length);
  const porCurva = [...CURVAS, ''].map(c => ({ c, n: real.filter(a => (a.vinculo === 'Consultoria' ? a.tipoCliente : '') === c) })).filter(x => x.n.length);
  return `<section class="opsec"><header><h3>${IC.acoes}Ações de Saúde</h3>${f.operadoraId ? '<span class="na-chip">Operadora: não se aplica</span>' : ''}${f.produto ? '<span class="na-chip">Produto: não se aplica (ações não vinculadas a contrato)</span>' : ''}</header>
    ${kpi4([['Ações realizadas', fmtNum(real.length)], ['Agendadas e planejadas', `${ag} <small class="kpi-sm">agendadas</small> · ${pl} <small class="kpi-sm">planejadas</small>`], ['Participações', fmtNum(part), 'soma de participantes'], ['Clientes atendidos', new Set(real.map(a => a.clienteId)).size]])}
    <div class="g2">
      <div class="gcard"><h4>Ações realizadas por mês</h4>${gBarras({ rotulos: ms.map(fmtMes), series: [{ nome: 'Realizadas', cor: COR.azul, valores: porMes.map(x => x.length) }], titulo: 'Ações realizadas por mês', parciais: parciaisIdx(ms) })}</div>
      <div class="gcard"><h4>Participações por mês <span class="muted small">(pessoas por ação, somadas)</span></h4>${gBarras({ rotulos: ms.map(fmtMes), series: [{ nome: 'Participações', cor: COR.turq, valores: porMes.map(x => x.reduce((s, a) => s + (Number(a.realizacao?.participantes) || 0), 0)) }], titulo: 'Participações por mês', parciais: parciaisIdx(ms) })}</div>
      <div class="gcard"><h4>Por categoria</h4>${gBarrasH(DB.categorias.map(k => ({ t: k.nome, v: real.filter(a => a.categoriaId === k.id).length })).sort((a, b) => b.v - a.v))}</div>
      <div class="gcard"><h4>Por modalidade</h4>${gBarrasH(Object.entries(MODALIDADES).map(([k, t]) => ({ t, v: real.filter(a => a.modalidade === k).length, cor: COR.turq })))}
        <h4 style="margin-top:16px">Cancelamentos por solicitante</h4>${gBarrasH(SOL)}<p class="small muted">Cancelamento pelo cliente: ${cc.base.length ? `${cc.cliente.length} de ${cc.base.length} ações agendadas — ${fmtPctV(razao(cc.cliente.length, cc.base.length))}` : SEM_BASE}</p></div>
    </div>
    ${fin ? `<div class="fin-row"><span>Valor cobrado dos clientes <b>${fmtMoeda(real.reduce((s, a) => s + (Number(a.realizacao?.valorCobrado) || 0), 0))}</b></span><span>Gastos da Mast <b>${fmtMoeda(real.reduce((s, a) => s + (gastoTotal(a.realizacao) || 0), 0))}</b></span><span class="muted small">ações realizadas no período</span></div>` : ''}
    <details class="det"><summary>Ver detalhamento</summary><div class="g2">
      <div><h4>Por profissional</h4><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Profissional / prestador</th><th class="num">Ações</th><th class="num">Participações</th></tr></thead><tbody>${porProf.map(x => `<tr><td>${esc(x.p.nome)}</td><td class="num">${x.n.length}</td><td class="num">${fmtNum(x.n.reduce((s, a) => s + (Number(a.realizacao?.participantes) || 0), 0))}</td></tr>`).join('') || '<tr><td colspan="3" class="muted">Sem registros</td></tr>'}</tbody></table></div></div>
      <div><h4>Por classificação</h4><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Classificação</th><th class="num">Ações</th><th class="num">Participações</th><th class="num">Clientes</th></tr></thead><tbody>${porCurva.map(x => `<tr><td>${x.c ? badgeCurva(x.c) : 'Sem classificação'}</td><td class="num">${x.n.length}</td><td class="num">${fmtNum(x.n.reduce((s, a) => s + (Number(a.realizacao?.participantes) || 0), 0))}</td><td class="num">${new Set(x.n.map(a => a.clienteId)).size}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Sem registros</td></tr>'}</tbody></table></div>
      ${pode('ind_operacionais') ? '<p style="margin-top:10px"><a href="#indicadores-acoes">Abrir o detalhamento mensal completo de Ações</a></p>' : ''}</div></div></details></section>`;
}
function serieComites(f) {
  const ms = mesesDoFiltro(f), k = calcComites(f), by = (L, m) => L.filter(cm => cm.mesRef === m).length;
  return { ms, k, series: [['Apresentados', COR.azul, k.ap], ['Enviados por e-mail', COR.turq, k.em], ['Não realizados · Mast', COR.err, k.mast], ['Impedidos · operadora', COR.cinza, k.excl], ['Justificativa pendente', COR.warn, k.opInc], ['Em aberto', COR.claro, k.abertos]].map(([nome, cor, L]) => ({ nome, cor, valores: ms.map(m => by(L, m)) })) };
}
function secaoComites(f) {
  const { ms, k, series } = serieComites(f), pr = producaoComites(f), anos = [...new Set(ms.map(m => +m.slice(0, 4)))];
  const metas = CURVAS.map(c => ({ c, ...anos.reduce((acc, a) => { const x = metaAnualComites(a, { ...f, curva: c }); acc.meta += a >= REGRA_COMITE.inicio ? x.total : 0; acc.cli += x.clientes; return acc; }, { meta: 0, cli: 0 }), prev: k.L.filter(cm => cm.classificacao === c).length, ent: [...k.ap, ...k.em].filter(cm => cm.classificacao === c).length }));
  return `<section class="opsec"><header><h3>${IC.comites}Comitês de Saúde</h3>${f.operadoraId ? '<span class="na-chip">Comitês com várias operadoras aparecem em cada uma; no total contam uma vez</span>' : ''}${f.produto ? '<span class="na-chip">Produto: comitês que contemplam o produto; um comitê de Saúde e Odonto conta uma vez</span>' : ''}</header>
    ${kpi4([['Previstos no período', k.previstos, 'mês de referência do planejamento'], ['Apresentados', k.ap.length], ['Enviados por e-mail', k.em.length], ['Em aberto', k.abertos.length, k.abertosVencidos.length ? `${k.abertosVencidos.length} com mês encerrado sem resultado` : '']])}
    <div class="g2">
      <div class="gcard g-wide"><h4>Planejado x cumprimento por mês de referência</h4>${gBarras({ rotulos: ms.map(fmtMes), series, titulo: 'Comitês por mês de referência', parciais: parciaisIdx(ms) })}${legenda(series.map(s => [s.nome, s.cor]))}</div>
      <div class="gcard"><h4>Apoio à gestão <span class="na-chip">sem meta</span></h4>
        <dl class="mini-dl"><div><dt>Cumprimento Mast (ajustado)</dt><dd>${k.cumprimento == null ? SEM_BASE : fmtPctV(k.cumprimento)} <small>${k.entregues} de ${k.denom} elegíveis</small></dd></div><div><dt>Impacto das operadoras</dt><dd>${k.impacto == null ? SEM_BASE : fmtPctV(k.impacto)} <small>${k.excl.length} de ${k.previstos} previstos</small></dd></div>
        <div><dt>Falhas Mast</dt><dd>${k.mast.length}</dd></div><div><dt>Impedimentos por operadora</dt><dd>${k.excl.length}${k.opInc.length ? ` <small>+${k.opInc.length} sem justificativa completa</small>` : ''}</dd></div></dl>
        <h4 style="margin-top:14px">Produção pela data efetiva</h4><p class="small">${pr.ap} apresentações e ${pr.em} envios por e-mail realizados no período${k.parcial ? ' (período em andamento)' : ''}.</p></div>
    </div>
    <details class="det"><summary>Ver detalhamento</summary><div class="g2">
      <div><h4>Metas anuais por classificação</h4><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Classificação</th><th class="num">Clientes planejados</th><th class="num">Meta anual</th><th class="num">Previstos no período</th><th class="num">Entregues</th></tr></thead><tbody>${metas.map(x => `<tr><td>${badgeCurva(x.c)}</td><td class="num">${x.cli}</td><td class="num">${anos.some(a => a >= REGRA_COMITE.inicio) ? x.meta : '<span class="muted">regra a partir de 2027</span>'}</td><td class="num">${x.prev}</td><td class="num">${x.ent}</td></tr>`).join('')}</tbody></table></div></div>
      <div><h4>Mês a mês</h4><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Mês</th>${series.map(s => `<th class="num">${s.nome}</th>`).join('')}</tr></thead><tbody>${ms.map((m, i) => `<tr><td>${fmtMes(m)}</td>${series.map(s => `<td class="num">${s.valores[i]}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div></div></details></section>`;
}
function serieSin(f) {
  const ms = mesesDoFiltro(f), s = calcSin(f), by = (L, m) => L.filter(x => x.o.refMes === m).length;
  return { ms, s, series: [['No prazo', COR.azul, s.noPrazo], ['Entregue com atraso', COR.warn, s.atrasadas], ['Atrasado · sem envio', COR.err, s.vencidas], ['Dentro do prazo (em aberto)', COR.claro, s.emAberto], ['Aguardando bases', COR.roxo, s.aguardando]].map(([nome, cor, L]) => ({ nome, cor, valores: ms.map(m => by(L, m)) })) };
}
function secaoSin(f) {
  const { ms, s, series } = serieSin(f), seq = seqFiltradas(f), exig = s.S.filter(x => x.s.linearExig).length;
  const porOp = DB.operadoras.map(o => { const X = s.S.filter(x => contr(x.o.contratoId)?.operadoraId === o.id && !x.s.ent); const v = X.filter(x => x.s.k === 'vencida').length, ag = X.filter(x => x.s.k === 'aguardando').length, ab = X.length - v - ag; return { t: o.nome, v: X.length, s: [v ? `${v} vencida(s)` : '', ag ? `${ag} aguardando bases` : '', ab ? `${ab} no prazo` : ''].filter(Boolean).join(' · ') }; }).sort((a, b) => b.v - a.v);
  return `<section class="opsec"><header><h3>${IC.sinistralidade}Sinistralidade</h3>${f.unidadeId && !DB.sinObrig.some(o => o.unidadeId) ? '<span class="na-chip">Unidade: não se aplica</span>' : ''}</header>
    ${kpi4([['Obrigações previstas', s.previstas], ['Entregas realizadas', s.entregues.length, `${s.antecipadas.length} antecipada(s)`], ['Entregas vencidas', s.vencidas.length, s.atrasadas.length ? `+${s.atrasadas.length} entregue(s) com atraso` : 'sem envio após o prazo'], ['Aguardando bases', s.aguardando.length, 'fora do prazo interno']])}
    <div class="g2">
      <div class="gcard g-wide"><h4>Entregas por mês de referência</h4>${gBarras({ rotulos: ms.map(fmtMes), series, titulo: 'Sinistralidade por mês de referência', parciais: parciaisIdx(ms) })}${legenda(series.map(x => [x.nome, x.cor]))}</div>
      <div class="gcard"><h4>Por produto</h4>${porProdutoSin(s)}<h4 style="margin-top:12px">Pendências por operadora</h4>${gBarrasH(porOp)}
        <h4 style="margin-top:14px">Clientes com atraso recorrente</h4>${seq.length ? `<ul class="lst">${seq.map(x => `<li><b>${esc(cli(x.clienteId).nome)}</b> · ${esc(oper(contr(x.contratoId)?.operadoraId)?.nome || '')} · ${x.refs.map(fmtMes).join(', ')} <span class="badge ${x.acionamento ? 'st-agendada' : 'st-pendente'}">${x.acionamento ? 'Relacionamento acionado' : 'Acionamento pendente'}</span></li>`).join('')}</ul>` : '<p class="muted small">Nenhum cliente com três referências consecutivas pendentes.</p>'}
        <h4 style="margin-top:14px">Sinistro Linear <span class="na-chip">complementar</span></h4><p class="small">${s.lineares} enviado(s)${exig ? ` · ${exig} obrigação(ões) acima do break-even no período` : ''}. Não conta como entrega de sinistralidade.</p></div>
    </div>
    <details class="det"><summary>Ver detalhamento</summary><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Mês de referência</th>${series.map(x => `<th class="num">${x.nome}</th>`).join('')}<th class="num">% no prazo</th></tr></thead><tbody>${ms.map((m, i) => { const r = resultadoMes('sinPrazo', f, m); return `<tr><td>${fmtMes(m)}</td>${series.map(x => `<td class="num">${x.valores[i]}</td>`).join('')}<td class="num">${r.v == null ? 'Sem medição' : fmtPctV(r.v)}</td></tr>`; }).join('')}</tbody></table></div><p class="small muted">Categorias não se sobrepõem: cada obrigação aparece em uma única situação. Aguardando bases não é atraso interno.</p></details></section>`;
}
function paginaIndicadores() {
  if (!ui.res) ui.res = resPadrao();
  const f = resF(); ui.indG = f;
  const ks = Object.keys(IND_ESTR).filter(k => pode(IND_ESTR[k].perm));
  const op = [pode('ind_operacionais') && secaoAcoes(f), pode('ind_comites') && secaoComites(f), pode('ind_sinistro') && secaoSin(f)].filter(Boolean);
  return `<div class="ph"><div><h1 class="pg-t">Resultados da Medicina Preventiva</h1><p class="ph-sub">${rotuloPer(ui.res)}${f.clienteId ? ' · ' + esc(cli(f.clienteId)?.nome) : ''}</p></div>
    <div class="actions"><button class="btn btn-p" data-a="rs-exportar">${IC.baixar}Exportar relatório</button></div></div>
    ${filtrosResultados()}
    ${ks.length ? `<h2 class="blk">Indicadores estratégicos</h2><div class="kc-grid">${ks.map(k => cardEstrategico(k, f)).join('')}</div>
      <div class="evo-grid">${ks.map(k => painelEvolucao(k, f)).join('')}</div>${ks.some(k => IND_ESTR[k].desde && f.mesDe < IND_ESTR[k].desde) ? `<p class="nota-nc">Comitês e Sinistralidade antes de 2027: série anterior, não comparável com os critérios vigentes (pontos cinza, fora da contagem de meses na meta).</p>` : ''}` : ''}
    ${op.length ? `<h2 class="blk">Indicadores operacionais</h2>${op.join('')}` : ''}
    ${!ks.length && !op.length ? semAcesso('Nenhum indicador liberado para este usuário.') : ''}`;
}
posRender.indicadores = () => {};
/* ----- Analisar indicador (página própria, sem janelas sobrepostas) ----- */
const ABAS_IND = [['evolucao', 'Evolução e resultados'], ['base', 'Base e registros'], ['just', 'Justificativas e pontos de atenção'], ['ficha', 'Ficha técnica'], ['metas', 'Metas e revisão anual']];
PAGINAS.indicador = r => {
  const k = r.id; if (!IND_ESTR[k] || !pode(IND_ESTR[k].perm)) return semAcesso('Indicador não disponível para este usuário.');
  if (!ui.res) ui.res = resPadrao(); const f = resF(); ui.indG = f; ui.indAba = ui.indAba || 'evolucao';
  const D = IND_ESTR[k], R = resumoInd(k, f), g = pode('ind_gestao'), aba = ui.indAba;
  let corpo = '';
  if (aba === 'evolucao') corpo = `<div class="panel pad"><div class="evo-big">${gLinhaInd(k, R.S, { W: 760, H: 260 })}</div>${legenda([['Na meta', COR.azul, 'ci'], ['Abaixo da meta', COR.err, 'tr'], ['Meta do ano', COR.meta, 'ln'], ['Série anterior, não comparável', COR.cinza, 'tr']])}</div>
    <div class="panel" style="margin-top:16px"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Competência</th><th class="num">Resultado</th><th>Base do cálculo</th><th>Meta</th><th>Situação</th></tr></thead><tbody>
    ${R.S.map(s => `<tr><td class="nowrap">${fmtMesLongo(s.m)}${s.m === hojeSP().slice(0, 7) ? ' <span class="tag">parcial</span>' : ''}</td><td class="num"><b>${s.v == null ? '—' : fmtInd(k, s.v)}</b></td><td class="small">${s.base}${k === 'csatAcoes' && s.esp?.n ? `<div class="l2">Espectadores (à parte): ${fmtNota(s.esp.media)} · ${s.esp.n}</div>` : ''}</td><td>${s.sit === 'nao_comparavel' ? '—' : fmtMetaInd(k, s.meta)}</td><td><span class="badge ${SIT_IND[s.sit][1]}">${SIT_IND[s.sit][0]}</span></td></tr>`).join('')}</tbody></table></div></div>`;
  if (aba === 'base') { const { cab, lin } = registrosInd(k, f); corpo = `<div class="panel pad"><p class="small muted" style="margin-bottom:10px">Base: ${D.base}. Fora do cálculo: ${D.fora}</p>${tabelaRegistros(cab, lin)}</div>`; }
  if (aba === 'just') { const P = pontosAtencao(k, f, R); corpo = `<div class="g2"><div class="panel pad"><h3 class="ig-h" style="margin-top:0">Pontos de atenção</h3>${P.length ? `<ul class="ig-ul">${P.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '<p class="muted">Nenhum.</p>'}</div>
    <div class="panel pad"><h3 class="ig-h" style="margin-top:0">Justificativas por competência</h3>${R.S.filter(s => s.sit === 'nao_atingida' || s.sit === 'sem' || s.just.length).map(s => `<div class="just-row"><div><b>${fmtMesLongo(s.m)}</b> <span class="badge ${SIT_IND[s.sit][1]}">${SIT_IND[s.sit][0]}</span>${s.just.map(j => `<p class="small">${esc(j.texto)}<span class="l2"> — ${esc(j.por)}, ${fmtDataHora(j.em)}</span></p>`).join('')}</div>${g ? `<button class="btn btn-sm" data-a="ie-just" data-k="${k}" data-m="${s.m}">${s.just.length ? 'Acrescentar' : 'Registrar justificativa'}</button>` : ''}</div>`).join('') || '<p class="muted">Nenhum mês abaixo da meta ou sem medição.</p>'}</div></div>`; }
  if (aba === 'ficha') corpo = `<div class="panel pad"><dl class="ficha"><dt>Fórmula</dt><dd>${D.formula}</dd>${D.prazo ? `<dt>Regras de prazo</dt><dd>${D.prazo}</dd>` : ''}<dt>Unidade</dt><dd>${D.unid}</dd><dt>Direção</dt><dd>Quanto maior, melhor</dd><dt>Periodicidade</dt><dd>Mensal (${D.mesRef})</dd><dt>Base do cálculo</dt><dd>${D.base}</dd><dt>Fora do cálculo</dt><dd>${D.fora}</dd><dt>Fonte</dt><dd>${D.fonte}</dd>
    <dt>Responsável</dt><dd>${ehAdm() ? `<div style="display:flex;gap:8px;max-width:420px"><input class="inp" id="ir_resp" value="${esc(DB.config.indResp?.[k] || '')}" maxlength="80" placeholder="Não definido"><button class="btn btn-sm" data-a="ie-resp" data-k="${k}">Salvar</button></div>` : esc(DB.config.indResp?.[k] || 'Não definido')}</dd>${D.desde ? `<dt>Comparabilidade</dt><dd>Série vigente a partir de ${fmtMesLongo(D.desde).toLowerCase()}. ${NAO_COMPARAVEL_TXT}</dd>` : ''}</dl></div>`;
  if (aba === 'metas') { const revs = DB.indRevisoes.filter(x => x.k === k); corpo = `<div class="panel pad"><h3 class="ig-h" style="margin-top:0">Histórico de metas</h3>${tabelaMetas(k)}</div>
    <div class="panel pad" style="margin-top:16px"><div class="sec-h" style="margin-bottom:8px"><h3 class="ig-h" style="margin:0">Revisões registradas</h3>${g ? `<button class="btn btn-p btn-sm" data-a="ie-revisao" data-k="${k}">Registrar revisão</button>` : ''}</div>${revs.length ? `<ul class="hist">${revs.slice().reverse().map(x => `<li><b>${x.tipo} ${x.anoRevisado} → ${x.anoAlvo}: ${esc(x.decisao)}</b>${x.metaProposta != null ? ` · meta proposta ${fmtInd(k, x.metaProposta)}` : ''}<div class="l2">Ajustes: ${esc(x.ajustes || '—')} · Racional: ${esc(x.racional || '—')}${x.justificativa ? ' · Justificativa: ' + esc(x.justificativa) : ''}</div><div class="l2">${esc(x.por)} · ${fmtDataHora(x.em)}</div></li>`).join('')}</ul>` : '<p class="muted">Nenhuma revisão registrada.</p>'}</div>`; }
  const a = R.atual, sit = SIT_IND[a.sit];
  return `<div class="crumb"><a class="btn btn-g btn-sm" href="#indicadores">${IC.voltar}Voltar para Resultados</a></div>
    <div class="ph"><div><h1 class="pg-t">${D.t}</h1><p class="ph-sub">${rotuloPer(ui.res)}${f.clienteId ? ' · ' + esc(cli(f.clienteId)?.nome) : ''}${chipsRes(ui.res).map(c => ' · ' + esc(c[1])).join('')}</p></div>
      <div class="ph-res"><span>Competência ${fmtMes(a.m)}${R.parcial ? ' (parcial)' : ''}</span><b>${a.v == null ? 'Sem medição' : fmtInd(k, a.v)}</b><span class="badge ${sit[1]}">${sit[0]}</span><span>Meses na meta: <b>${R.medidos ? `${R.naMeta} de ${R.medidos}` : '—'}</b></span></div></div>
    <div class="tabs" role="tablist">${ABAS_IND.map(([x, t]) => `<button role="tab" aria-selected="${aba === x}" class="${aba === x ? 'on' : ''}" data-a="ind-aba" data-v="${x}">${t}</button>`).join('')}</div>${corpo}`;
};
function modalJustInd(k, m) {
  modalForm(`Justificativa · ${fmtMesLongo(m)}`, fld('ij_txt', 'Justificativa ou ponto de atenção', `<textarea class="inp" id="ij_txt" maxlength="600"></textarea>`, { req: 1, cls: 'full', hint: 'Explica o resultado; não altera o resultado nem a situação em relação à meta.' }), () => {
    const t = mv('ij_txt'); if (t.length < 10) { mostrarErros({ ij_txt: 'Mínimo de 10 caracteres.' }, $('#modalRoot')); return false; }
    DB.indJust.push({ k, mes: m, texto: t, em: new Date().toISOString(), por: usr().nome }); toast('Justificativa registrada.'); return true;
  });
}
PAGINAS.indAcoes = () => `<div class="crumb"><a class="btn btn-g btn-sm" href="#indicadores">${IC.voltar}Voltar para Resultados</a></div><div class="ph"><div><h1 class="pg-t">Ações de Saúde — detalhamento mensal</h1></div></div>${paginaIndOper()}`;
posRender.indAcoes = () => renderIndCorpo();
PAGINAS.avaliacoes = () => pode('csat_ver') ? `<div class="crumb"><a class="btn btn-g btn-sm" href="#acoes">${IC.voltar}Voltar para Ações de Saúde</a></div><div class="ph"><div><h1 class="pg-t">Avaliações (CSAT) das Ações</h1><p class="ph-sub">Importação da pesquisa do Mast Digital, vínculo às ações e resultados de RH e espectadores.</p></div></div>${paginaCsat()}` : semAcesso('Sem permissão para avaliações.');
Object.assign(acoesClique, {
  'rs-per': el => { ui.res.per = el.dataset.v; if (el.dataset.v !== 'custom') { ui.res.ref = ui.res.mesAte; aplicarPer(ui.res); } render(); },
  'rs-nav': el => { const n = +el.dataset.v * (ui.res.per === 'mes' ? 1 : ui.res.per === 'trim' ? 3 : 12); let r = addMesYM(ui.res.ref, n); if (r > hojeSP().slice(0, 7)) r = hojeSP().slice(0, 7); ui.res.ref = r; aplicarPer(ui.res); render(); },
  'rs-mais': () => { ui.res.mais = !ui.res.mais; render(); },
  'rs-rem': el => { ui.res[el.dataset.k] = ''; render(); },
  'rs-limpar': () => { ui.res = resPadrao(); render(); },
  'ind-aba': el => { ui.indAba = el.dataset.v; render(); },
  'ie-resp': el => { if (!ehAdm()) return; DB.config.indResp[el.dataset.k] = $('#ir_resp').value.trim(); salvar(); toast('Responsável atualizado.'); render(); },
});
document.addEventListener('change', ev => { const t = ev.target; if (t.dataset.rs && ui.res) { ui.res[t.dataset.rs] = t.value; if (t.dataset.rs === 'clienteId') ui.res.unidadeId = ''; if (ui.res.per === 'custom' && ui.res.mesAte < ui.res.mesDe) ui.res.mesAte = ui.res.mesDe; const id = t.id; render(); $('#' + id)?.focus(); } });
window.addEventListener('hashchange', () => { if (!location.hash.startsWith('#indicador-')) ui.indAba = 'evolucao'; });

/* Sinistralidade por produto: só contagens de obrigações; nenhum percentual de sinistralidade é somado ou tem média calculada entre produtos ou contratos. */
function porProdutoSin(s) {
  const L = [['saude', 'Saúde'], ['odonto', 'Odonto'], ['', 'Produto a classificar']].map(([p, t]) => { const X = s.S.filter(x => prodDoObrig(x.o) === p); return { t, n: X.length, med: X.filter(x => x.s.medido).length, np: X.filter(x => x.s.k === 'no_prazo').length, ent: X.filter(x => x.s.ent).length }; }).filter(x => x.n);
  return L.length ? `<table class="tbl tbl-mini"><thead><tr><th>Produto</th><th class="num">Obrigações</th><th class="num">Entregues</th><th class="num">No prazo / medidas</th></tr></thead><tbody>${L.map(x => `<tr><td>${x.t}</td><td class="num">${x.n}</td><td class="num">${x.ent}</td><td class="num">${x.np} de ${x.med}</td></tr>`).join('')}</tbody></table><p class="hint">Contagens por contrato; percentuais de sinistralidade não são somados nem combinados entre produtos.</p>` : '<p class="muted small">Sem obrigações no período.</p>';
}
/* ---- src/21_relatorio.js ---- */
/* ===================== Relatórios para encaminhamento (Executivo e Performance/Qualidade) ===================== */
const baseDemo = () => (DB.profissionais || []).some(p => p.demo) || (DB.operadoras || []).some(o => o.demo);
const chaveAnalise = f => [f.mesDe, f.mesAte, f.clienteId, f.unidadeId, f.curva, f.operadoraId].join('|') + (f.produto ? '|' + f.produto : '');
function filtrosTexto(f) { return [`Período: ${fmtMes(f.mesDe)} a ${fmtMes(f.mesAte)}`, f.clienteId ? 'Cliente: ' + cli(f.clienteId)?.nome : 'Todos os clientes', f.unidadeId ? 'Unidade: ' + uni(f.unidadeId)?.nome : '', f.curva ? 'Classificação: ' + f.curva : '', f.operadoraId ? 'Operadora: ' + oper(f.operadoraId)?.nome : '', f.produto ? 'Produto: ' + (PRODUTOS[f.produto] || 'a classificar') + ' (não se aplica a Ações)' : ''].filter(Boolean); }
function cardRel(k, f) {
  const R = resumoInd(k, f), a = R.atual, meta = metaDe(k, a.m.slice(0, 4)), sit = SIT_IND[a.sit];
  return `<div class="c"><div class="c-t">${esc(IND_ESTR[k].t.replace('Disponibilização dos Relatórios de Sinistralidade no prazo', 'Sinistralidade disponibilizada no prazo'))}</div><div class="c-v">${a.v == null ? 'Sem medição' : fmtInd(k, a.v)}</div>
    <div class="c-s">Competência ${fmtMesLongo(a.m).toLowerCase()}${R.parcial ? ' (parcial)' : ''}</div><div class="c-s">Meta ${a.m.slice(0, 4)}: <b>${meta ? fmtMetaInd(k, meta) : 'sem meta definida'}</b> · <b>${sit[0]}</b></div>
    <div class="c-s">Base: ${baseCurta(k, a)} · Meses na meta: <b>${R.medidos ? `${R.naMeta} de ${R.medidos}` : '—'}</b></div>${a.v == null && R.ult ? `<div class="c-s">Último resultado: ${fmtInd(k, R.ult.v)} (${fmtMes(R.ult.m)})</div>` : ''}</div>`;
}
function tabelaMensalRel(k, f) {
  const R = resumoInd(k, f);
  return `<table><thead><tr><th>Competência</th><th class="n">Resultado</th><th>Base do cálculo</th><th>Meta</th><th>Situação</th><th>Justificativa</th></tr></thead><tbody>${R.S.map(s => `<tr><td>${fmtMes(s.m)}${s.m === hojeSP().slice(0, 7) ? ' (parcial)' : ''}</td><td class="n"><b>${s.v == null ? '—' : fmtInd(k, s.v)}</b></td><td>${esc(s.base)}</td><td>${s.sit === 'nao_comparavel' ? '—' : fmtMetaInd(k, s.meta)}</td><td>${SIT_IND[s.sit][0]}</td><td>${s.just.map(j => esc(j.texto)).join('<br>') || ''}</td></tr>`).join('')}</tbody></table>`;
}
function relatorioHTML(modelo, f, op) {
  const exec = modelo === 'executivo', ks = Object.keys(IND_ESTR).filter(k => pode(IND_ESTR[k].perm)), fin = op.fin && pode('ind_financeiros');
  const emissao = new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, dateStyle: 'short', timeStyle: 'short' }).format(new Date());
  const titulo = exec ? 'Relatório Executivo — Diretoria' : 'Relatório de Performance e Qualidade';
  const kp = itens => `<div class="k">${itens.map(([l, v, s]) => `<div><span>${l}</span><b>${v}</b>${s ? `<small>${s}</small>` : ''}</div>`).join('')}</div>`;
  // Pilares
  const fa = fAcoes(f), LA = filtrarInd(fa), real = LA.filter(a => a.status === 'realizada'), ms = mesesDoFiltro(f), cc = calcCancelCliente(f);
  const acoes = pode('ind_operacionais') ? `<section class="blk"><h3>Ações de Saúde</h3>${kp([['Realizadas', real.length], ['Agendadas', LA.filter(a => a.status === 'agendada').length], ['Planejadas', LA.filter(a => PRE_AGENDA.includes(a.status)).length], ['Participações', fmtNum(real.reduce((s, a) => s + (Number(a.realizacao?.participantes) || 0), 0))], ['Clientes atendidos', new Set(real.map(a => a.clienteId)).size]])}
    ${gBarras({ rotulos: ms.map(fmtMes), series: [{ nome: 'Realizadas', cor: COR.azul, valores: ms.map(m => real.filter(a => dataRef(a).slice(0, 7) === m).length) }], titulo: 'Ações realizadas por mês', W: 640, H: 190 })}<p class="cap">Ações realizadas por mês (data efetiva). Cancelamento pelo cliente: ${cc.base.length ? `${cc.cliente.length} de ${cc.base.length} ações agendadas (${fmtPctV(razao(cc.cliente.length, cc.base.length))})` : SEM_BASE}.</p>
    ${fin ? `<p class="cap">Valor cobrado: <b>${fmtMoeda(real.reduce((s, a) => s + (Number(a.realizacao?.valorCobrado) || 0), 0))}</b> · Gastos da Mast: <b>${fmtMoeda(real.reduce((s, a) => s + (gastoTotal(a.realizacao) || 0), 0))}</b></p>` : ''}</section>` : '';
  const sc = pode('ind_comites') ? serieComites(f) : null;
  const comites = sc ? `<section class="blk"><h3>Comitês de Saúde</h3>${kp([['Previstos', sc.k.previstos], ['Apresentados', sc.k.ap.length], ['Por e-mail', sc.k.em.length], ['Em aberto', sc.k.abertos.length], ['Cumprimento Mast*', sc.k.cumprimento == null ? SEM_BASE : fmtPctV(sc.k.cumprimento)]])}
    ${gBarras({ rotulos: sc.ms.map(fmtMes), series: sc.series, titulo: 'Comitês por mês de referência', W: 640, H: 190 })}${legenda(sc.series.map(s => [s.nome, s.cor]))}<p class="cap">* Apoio à gestão, sem meta definida: ${sc.k.entregues} entregues de ${sc.k.denom} elegíveis; impacto das operadoras ${sc.k.impacto == null ? SEM_BASE : fmtPctV(sc.k.impacto)} (${sc.k.excl.length} de ${sc.k.previstos}).</p></section>` : '';
  const ss = pode('ind_sinistro') ? serieSin(f) : null;
  const sin = ss ? `<section class="blk"><h3>Sinistralidade</h3>${kp([['Obrigações previstas', ss.s.previstas], ['Entregas realizadas', ss.s.entregues.length], ['Vencidas sem envio', ss.s.vencidas.length], ['Aguardando bases', ss.s.aguardando.length], ['Sinistros Lineares', ss.s.lineares]])}
    ${gBarras({ rotulos: ss.ms.map(fmtMes), series: ss.series, titulo: 'Sinistralidade por mês de referência', W: 640, H: 190 })}${legenda(ss.series.map(s => [s.nome, s.cor]))}<p class="cap">Mês de referência da obrigação; envios antecipados contam na referência atendida. Aguardando bases não é atraso interno.</p></section>` : '';
  const pontos = ks.map(k => { const P = pontosAtencao(k, f, resumoInd(k, f)); return P.length ? `<h4>${esc(IND_ESTR[k].t)}</h4><ul>${P.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''; }).join('');
  const analise = (op.analise || '').trim();
  // Somente Performance e Qualidade
  let pq = '';
  if (!exec) {
    const k = sc?.k, excl = k ? [...k.excl, ...k.opInc] : [], pend = agruparPendencias();
    const porMod = {}; pend.forEach(r => r.problemas.forEach(p => { const key = `${MOD_PEND[r.mod]} · ${p.tipo}`; porMod[key] = (porMod[key] || 0) + 1; }));
    pq = `<section class="pb"><h2>Resultados mensais, bases e justificativas</h2>${ks.map(kk => `<div class="blk"><h3>${esc(IND_ESTR[kk].t)}</h3>${tabelaMensalRel(kk, f)}</div>`).join('')}</section>
      <section class="pb"><h2>Exclusões e impacto das operadoras</h2>
      ${k ? `<h3>Comitês fora do denominador ou com justificativa incompleta</h3>${excl.length ? `<table><thead><tr><th>Comitê</th><th>Cliente</th><th>Mês</th><th>Operadora(s)</th><th>Motivo</th><th>Situação</th></tr></thead><tbody>${excl.map(cm => `<tr><td>${cm.id}</td><td>${esc(cli(cm.clienteId)?.nome)}</td><td>${fmtMes(cm.mesRef)}</td><td>${esc(opsTxt(cm.falha?.operadoraIds || []))}</td><td>${esc(FALHA_OP_MOTIVO[cm.falha?.motivo] || '—')}</td><td>${situacaoCom(cm).t}</td></tr>`).join('')}</tbody></table>` : '<p class="cap">Nenhum.</p>'}
        <p class="cap">Impacto das operadoras: ${k.impacto == null ? SEM_BASE : fmtPctV(k.impacto)}. Com várias operadoras, cada comitê conta uma vez no total; o detalhamento por operadora pode ter sobreposição.</p>` : ''}
      ${ss ? `<h3>Sinistralidade fora da medição do prazo</h3><p class="cap">${ss.s.emAberto.length} obrigação(ões) dentro do prazo, ainda sem envio · ${ss.s.aguardando.length} aguardando bases completas da operadora.</p>
        ${ss.s.aguardando.length ? `<table><thead><tr><th>Obrigação</th><th>Cliente</th><th>Operadora</th><th>Referência</th><th>Bases</th></tr></thead><tbody>${ss.s.aguardando.map(x => `<tr><td>${x.o.id}</td><td>${esc(cli(x.o.clienteId)?.nome)}</td><td>${esc(oper(contr(x.o.contratoId)?.operadoraId)?.nome || '')}</td><td>${fmtMes(x.o.refMes)}</td><td>${BASES_SIN[x.o.bases]}</td></tr>`).join('')}</tbody></table>` : ''}` : ''}</section>
      <section class="pb"><h2>Informações incompletas relevantes</h2>${Object.keys(porMod).length ? `<table><thead><tr><th>Módulo e tipo</th><th class="n">Ocorrências</th></tr></thead><tbody>${Object.entries(porMod).sort((a, b) => b[1] - a[1]).map(([t, n]) => `<tr><td>${esc(t)}</td><td class="n">${n}</td></tr>`).join('')}</tbody></table><p class="cap">${pend.length} registro(s) afetado(s), conforme a Central de Pendências na data de emissão (sem filtro de período).</p>` : '<p class="cap">Nenhuma pendência aberta.</p>'}</section>
      <section class="pb"><h2>Fichas técnicas e histórico de metas</h2>${ks.map(kk => { const D = IND_ESTR[kk]; return `<div class="blk"><h3>${esc(D.t)}</h3><dl><dt>Fórmula</dt><dd>${D.formula}</dd>${D.prazo ? `<dt>Prazo</dt><dd>${D.prazo}</dd>` : ''}<dt>Unidade</dt><dd>${D.unid}</dd><dt>Direção</dt><dd>Quanto maior, melhor</dd><dt>Periodicidade</dt><dd>Mensal (${D.mesRef})</dd><dt>Base</dt><dd>${D.base}</dd><dt>Fora do cálculo</dt><dd>${D.fora}</dd><dt>Fonte</dt><dd>${D.fonte}</dd><dt>Responsável</dt><dd>${esc(DB.config.indResp?.[kk] || 'Não definido')}</dd></dl>
        <table><thead><tr><th>Ano</th><th>Meta</th><th>Situação</th><th>Observação</th></tr></thead><tbody>${(DB.config.indMetas[kk] || []).map(e => `<tr><td>${e.ano}</td><td>${e.meta == null ? '—' : fmtInd(kk, e.meta)}</td><td>${{ vigente: 'Vigente', proposta: 'Proposta', sem_meta: 'Sem meta formal', substituida: 'Substituída', proposta_revisao: 'Proposta de revisão' }[e.status] || e.status}</td><td>${esc(e.obs || '')}</td></tr>`).join('')}</tbody></table></div>`; }).join('')}</section>`;
  }
  const rod = `${exec ? 'Executivo' : 'Performance e Qualidade'} · ${fmtMes(f.mesDe)} a ${fmtMes(f.mesAte)}`;
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${titulo} · ${fmtMes(f.mesDe)} a ${fmtMes(f.mesAte)}</title><style>
  @page{size:A4;margin:16mm 14mm 18mm;@bottom-left{content:"Mast · Medicina Preventiva — ${rod}";font:8.5pt Inter,Arial,sans-serif;color:#62748B}@bottom-right{content:"Página " counter(page) " de " counter(pages);font:8.5pt Inter,Arial,sans-serif;color:#62748B}}
  *{box-sizing:border-box}body{font:10.5pt/1.45 Inter,Arial,sans-serif;color:#172B45;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .cab{background:#173F70;color:#fff;border-radius:3mm;padding:7mm 8mm;margin-bottom:6mm}.cab .m{font-weight:800;font-size:13pt;letter-spacing:.02em}.cab .m i{font-style:normal;color:#10BDD0}.cab h1{font-size:19pt;margin:2mm 0 1mm}.cab .s{font-size:9.5pt;color:#DCE6F2}
  .demo{display:inline-block;margin-top:2mm;background:#FCF1D9;color:#7A4F06;border-radius:2mm;padding:.6mm 2.5mm;font-size:8.5pt;font-weight:600}
  h2{font-size:14pt;color:#102F55;margin:6mm 0 3mm;break-after:avoid}h3{font-size:11.5pt;color:#102F55;margin:4mm 0 2mm;break-after:avoid}h4{font-size:10pt;margin:3mm 0 1mm;color:#102F55}
  .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm}.c{border:1px solid #E1E8F0;border-top:1.2mm solid #173F70;border-radius:2.5mm;padding:3mm 3.5mm;break-inside:avoid}.c-t{font-weight:600;font-size:9.5pt;color:#102F55}.c-v{font-size:22pt;font-weight:800;color:#173F70;line-height:1.15;margin:1mm 0}.c-s{font-size:8.6pt;color:#3F4F66}
  .evos{display:grid;grid-template-columns:1fr;gap:4mm;margin-top:2mm}.evo{border:1px solid #E1E8F0;border-radius:2.5mm;padding:2.5mm 3mm;break-inside:avoid}.evo h4{margin:0 0 1mm}
  svg{width:100%;height:auto;display:block}.gleg{display:flex;flex-wrap:wrap;gap:1mm 4mm;font-size:8pt;color:#62748B;margin-top:1mm}.gleg span{display:inline-flex;align-items:center;gap:1.5mm}.gleg i{display:inline-block;width:3mm;height:3mm;border-radius:.6mm}.gleg i.ci{border-radius:50%}.gleg i.tr{border-radius:50%;border:1.6px solid;background:#fff!important}.gleg i.ln{height:0;width:5mm;border-top:1.6px dashed #C0392B;background:none!important}
  .blk{break-inside:avoid;margin-bottom:4mm}.k{display:grid;grid-template-columns:repeat(5,1fr);gap:2mm;margin-bottom:2mm}.k div{background:#F3F6FA;border-radius:2mm;padding:2mm 2.5mm}.k span{display:block;font-size:7.8pt;color:#62748B}.k b{font-size:13pt;color:#173F70}.k small{display:block;font-size:7.5pt;color:#62748B}
  .cap{font-size:8.8pt;color:#3F4F66;margin:1.5mm 0 0}
  table{width:100%;border-collapse:collapse;font-size:8.6pt;margin:1mm 0 2mm}th,td{border-bottom:1px solid #E1E8F0;padding:1.3mm 2mm;text-align:left;vertical-align:top}th{background:#F3F6FA;color:#102F55}.n{text-align:right}tr{break-inside:avoid}thead{display:table-header-group}
  dl{display:grid;grid-template-columns:32mm 1fr;gap:1mm 3mm;font-size:8.8pt;margin:0 0 2mm}dt{font-weight:600;color:#62748B}dd{margin:0}
  ul{margin:0 0 2mm;padding-left:5mm;font-size:9pt}.an{border:1px solid #E1E8F0;border-radius:2.5mm;padding:3mm 4mm;white-space:pre-wrap;font-size:9.5pt}
  .pb{break-before:page}.nb{font-size:8.5pt;color:#62748B;margin-top:2mm}
  @media screen{body{background:#E9EDF2;padding:10px}.pg{background:#fff;max-width:210mm;margin:0 auto;padding:16mm 14mm;box-shadow:0 2px 10px #0002}}
  </style></head><body><div class="pg">
  <div class="cab"><div class="m">MAST<i>·</i>gestão · Medicina Preventiva</div><h1>${titulo}</h1>
    <div class="s">${filtrosTexto(f).map(esc).join(' · ')}${f.mesAte === hojeSP().slice(0, 7) ? ' · mês final parcial' : ''}</div><div class="s">Emitido em ${emissao} por ${esc(usr().nome)}</div>${baseDemo() ? '<div class="demo">Dados fictícios de demonstração</div>' : ''}</div>
  <h2>Visão geral do período</h2><div class="cards">${ks.map(k => cardRel(k, f)).join('')}</div>
  <h3>Leitura rápida</h3><table><thead><tr><th>Indicador</th><th>Competência</th><th class="n">Resultado</th><th>Meta</th><th>Situação</th><th>Meses na meta</th><th>Último resultado</th></tr></thead><tbody>${ks.map(k => { const R = resumoInd(k, f), a = R.atual; return `<tr><td>${esc(IND_ESTR[k].t)}</td><td>${fmtMes(a.m)}${R.parcial ? ' (parcial)' : ''}</td><td class="n"><b>${a.v == null ? 'Sem medição' : fmtInd(k, a.v)}</b></td><td>${fmtMetaInd(k, metaDe(k, a.m.slice(0, 4)))}</td><td>${SIT_IND[a.sit][0]}</td><td>${R.medidos ? `${R.naMeta} de ${R.medidos}` : '—'}</td><td>${R.ult ? `${fmtInd(k, R.ult.v)} (${fmtMes(R.ult.m)})` : '—'}</td></tr>`; }).join('')}</tbody></table>
  <section class="pb"><h2>Evolução mensal dos indicadores estratégicos</h2><div class="evos">${ks.map(k => { const R = resumoInd(k, f); return `<div class="evo"><h4>${esc(IND_ESTR[k].t.replace('Disponibilização dos Relatórios de Sinistralidade no prazo', 'Sinistralidade no prazo'))} · ${IND_ESTR[k].esc === 'pct' ? '%' : 'nota 1 a 5'}</h4>${gLinhaInd(k, R.S, { W: 680, H: 200, todos: true })}${legenda([['Na meta', COR.azul, 'ci'], ['Abaixo', COR.err, 'tr'], ['Meta', COR.meta, 'ln'], ...(R.naoComp ? [['Não comparável', COR.cinza, 'tr']] : [])])}</div>`; }).join('')}</div>
  ${ks.some(k => IND_ESTR[k].desde && f.mesDe < IND_ESTR[k].desde) ? `<p class="nb">${NAO_COMPARAVEL_TXT}</p>` : ''}</section>
  <section class="pb"><h2>Evolução e resultados dos três pilares</h2>${acoes}${comites}${sin}<p class="nb">Os pilares não são somados entre si. Volume comprova produção; não há taxa de utilização da equipe sem dados de capacidade.</p></section>
  <section class="${exec ? 'pb' : ''}"><h2>Pontos de atenção e análise gerencial</h2>${pontos || '<p class="cap">Nenhum ponto de atenção calculado.</p>'}<h3>Análise gerencial</h3>${analise ? `<div class="an">${esc(analise)}</div>` : '<p class="cap">Não preenchida. O sistema não gera análises, causas ou recomendações automaticamente.</p>'}</section>
  ${pq}</div></body></html>`;
}
/* ----- Excel com os mesmos valores da tela ----- */
function exportarExcelResultados(f) {
  const ks = Object.keys(IND_ESTR).filter(k => pode(IND_ESTR[k].perm)), abas = [];
  abas.push({ nome: 'Filtros', ws: criarAba([{ t: 'Campo', w: 22 }, { t: 'Valor', w: 60 }], [['Relatório', 'Resultados da Medicina Preventiva'], ...filtrosTexto(f).map(x => x.split(': ')).map(x => x.length > 1 ? x : ['Cliente', x[0]]), ['Emitido em', fmtDataHora(new Date().toISOString())], ['Base', baseDemo() ? 'Dados fictícios de demonstração' : 'Dados do navegador']]) });
  const lin = []; ks.forEach(k => resumoInd(k, f).S.forEach(s => lin.push([IND_ESTR[k].t, fmtMes(s.m), s.v == null ? null : Math.round(s.v * 100) / 100, s.n, s.base, s.sit === 'nao_comparavel' ? '' : s.meta ? s.meta.meta : '', SIT_IND[s.sit][0]])));
  abas.push({ nome: 'Estratégicos', ws: criarAba([{ t: 'Indicador', w: 46 }, { t: 'Competência', w: 12 }, { t: 'Resultado', tipo: 'num', w: 11 }, { t: 'Base (n)', tipo: 'num', w: 9 }, { t: 'Base do cálculo', w: 48 }, { t: 'Meta', w: 8 }, { t: 'Situação', w: 28 }], lin) });
  const ms = mesesDoFiltro(f);
  if (pode('ind_operacionais')) { const real = filtrarInd(fAcoes(f)).filter(a => a.status === 'realizada'); abas.push({ nome: 'Ações', ws: criarAba([{ t: 'Mês', w: 10 }, { t: 'Ações realizadas', tipo: 'num', w: 16 }, { t: 'Participações', tipo: 'num', w: 14 }, { t: 'Clientes atendidos', tipo: 'num', w: 16 }], ms.map(m => { const L = real.filter(a => dataRef(a).slice(0, 7) === m); return [fmtMes(m), L.length, L.reduce((s, a) => s + (Number(a.realizacao?.participantes) || 0), 0), new Set(L.map(a => a.clienteId)).size]; })) }); }
  if (pode('ind_comites')) { const sc = serieComites(f); abas.push({ nome: 'Comitês', ws: criarAba([{ t: 'Mês de referência', w: 16 }, ...sc.series.map(s => ({ t: s.nome, tipo: 'num', w: 18 }))], sc.ms.map((m, i) => [fmtMes(m), ...sc.series.map(s => s.valores[i])])) }); }
  if (pode('ind_sinistro')) { const ss = serieSin(f); abas.push({ nome: 'Sinistralidade', ws: criarAba([{ t: 'Mês de referência', w: 16 }, ...ss.series.map(s => ({ t: s.nome, tipo: 'num', w: 18 }))], ss.ms.map((m, i) => [fmtMes(m), ...ss.series.map(s => s.valores[i])])) }); }
  if (pode('ind_comites')) { const L = DB.comites.filter(cm => comNoFiltro(cm, f)).sort((a, b) => a.mesRef.localeCompare(b.mesRef)); abas.push({ nome: 'Comitês (registros)', ws: criarAba([{ t: 'Comitê', w: 10 }, { t: 'Cliente', w: 30 }, { t: 'Mês de referência', w: 14 }, { t: 'Situação', w: 26 }, { t: 'Produtos contemplados', w: 18 }, { t: 'Operadoras e contratos contemplados', w: 70 }],
    L.map(cm => [cm.id, cli(cm.clienteId)?.nome || '', fmtMes(cm.mesRef), situacaoCom(cm).t, prodsDoComite(cm).map(p => PRODUTOS[p] || 'a classificar').join(' e '), (cm.contratoIds || []).map(k => nomeContrato(contr(k))).join('; ')])) }); }
  if (pode('ind_sinistro')) { const S = calcSin(f).S.sort((a, b) => a.o.refMes.localeCompare(b.o.refMes)); abas.push({ nome: 'Sinistralidade (registros)', ws: criarAba([{ t: 'Obrigação', w: 10 }, { t: 'Cliente', w: 28 }, { t: 'Produto', w: 12 }, { t: 'Operadora', w: 18 }, { t: 'Contrato', w: 14 }, { t: 'Referência', w: 11 }, { t: 'Competência', w: 11 }, { t: 'Situação', w: 24 }, { t: '1ª disponibilização', w: 14 }, { t: 'Sinistralidade acumulada (%)', tipo: 'num', w: 14 }, { t: 'Break-even do contrato (%)', tipo: 'num', w: 14 }],
    S.map(({ o, s }) => { const k = contr(o.contratoId); return [o.id, cli(o.clienteId)?.nome || '', produtoTxt(k), oper(k?.operadoraId)?.nome || '', k?.numero || '', fmtMes(o.refMes), o.competencia ? fmtMes(o.competencia) : '', EST_SIN[s.k][0] + (s.antecipado ? ' · antecipado' : ''), s.e ? fmtData(s.e.data) : '', o.sinistralidade, o.breakEven]; })) }); }
  baixarXlsx(`resultados-medicina-preventiva_${f.mesDe}_${f.mesAte}.xlsx`, abas);
}
function modalExportar() {
  const f = resF(), an = (DB.analises || {})[chaveAnalise(f)] || '';
  ui.exp = ui.exp || { modelo: 'executivo', fin: false };
  abrirModal({ titulo: 'Exportar relatório', wide: true, corpo: `<div id="expCorpo">${corpoExportar(f, an)}</div>`, rodape: `<button class="btn" data-a="modal-fechar">Fechar</button><button class="btn" data-a="exp-xlsx">${IC.baixar}Exportar dados (Excel)</button><button class="btn btn-p" data-a="exp-previa">Gerar prévia</button>` });
}
function corpoExportar(f, an) {
  return `<p class="small muted" style="margin-bottom:12px">${filtrosTexto(f).map(esc).join(' · ')}. O relatório usa exatamente os filtros desta tela.</p>
    <div class="exp-mod">${[['executivo', 'Executivo — Diretoria', 'Indicadores estratégicos, metas, tendências, produção consolidada e análise gerencial.'], ['qualidade', 'Performance e Qualidade', 'Resumo visual, resultados mensais, bases, justificativas, exclusões, impacto das operadoras, informações incompletas e fichas técnicas.']].map(([k, t, d]) => `<label class="exp-op ${ui.exp.modelo === k ? 'on' : ''}"><input type="radio" name="exp_mod" value="${k}" ${ui.exp.modelo === k ? 'checked' : ''}><b>${t}</b><span>${d}</span></label>`).join('')}</div>
    ${fld('exp_an', 'Análise gerencial (opcional, escrita por você)', `<textarea class="inp" id="exp_an" maxlength="3000" rows="5">${esc(an)}</textarea>`, { cls: 'full', hint: 'Fica salva para este período e filtros. O sistema não escreve análises nem recomendações.' })}
    ${pode('ind_financeiros') ? `<label class="check" style="margin-top:8px"><input type="checkbox" id="exp_fin" ${ui.exp.fin ? 'checked' : ''}> Incluir valores financeiros de Ações</label>` : ''}
    <p class="hint" style="margin-top:10px">O PDF é gerado pela impressão do navegador: na prévia, clique em “Imprimir / salvar em PDF” e escolha <b>Salvar como PDF</b> como destino.</p>`;
}
function previaExportar() {
  const f = resF(); DB.analises = DB.analises || {}; DB.analises[chaveAnalise(f)] = $('#exp_an').value.trim(); salvar();
  ui.exp.modelo = $('input[name=exp_mod]:checked')?.value || 'executivo'; ui.exp.fin = !!$('#exp_fin')?.checked;
  const html = relatorioHTML(ui.exp.modelo, f, { analise: DB.analises[chaveAnalise(f)], fin: ui.exp.fin });
  $('#expCorpo').innerHTML = `<iframe id="expPrev" class="pdf-prev" title="Prévia do relatório"></iframe>`; $('#expPrev').srcdoc = html;
  $('#modalRoot .modal-f').innerHTML = `<button class="btn" data-a="exp-voltar">Voltar às opções</button><button class="btn btn-p" data-a="exp-imprimir">Imprimir / salvar em PDF</button>`;
}
Object.assign(acoesClique, {
  'rs-exportar': () => modalExportar(),
  'exp-previa': () => previaExportar(),
  'exp-voltar': () => modalExportar(),
  'exp-imprimir': () => { const fr = $('#expPrev'); try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { toast('Impressão indisponível nesta visualização. Abra o arquivo do sistema diretamente no navegador.', 'err'); } },
  'exp-xlsx': () => exportarExcelResultados(resF()),
});
document.addEventListener('change', ev => { if (ev.target.name === 'exp_mod') { ui.exp.modelo = ev.target.value; $$('.exp-op').forEach(l => l.classList.toggle('on', l.querySelector('input').checked)); } });
/* ---- src/22_pend_macro.js ---- */
/* ===================== Central de Pendências — visão macro (v7) ===================== */
/* Um item por registro afetado, com todos os problemas dele. A correção é feita no registro original. */
const MOD_PEND = { acoes: 'Ações de Saúde', comites: 'Comitês', sinistro: 'Sinistralidade', cadastros: 'Cadastros' };
const CRIT = { vencido: ['Vencidas ou atrasadas', 'st-cancelada-err'], proximo: ['Próximos 7 dias', 'st-pendente'], atencao: ['Demais pendências', 'st-cancelada nodot'] };
function agruparPendencias() {
  const h = hojeSP(), out = [];
  if (pode('pend_ver')) acoesComPendencia().forEach(a => { const ks = pendenciasAcao(a), d = a.status === 'realizada' ? dataRef(a) : a.data;
    out.push({ mod: 'acoes', chave: 'acao:' + a.id, ref: a.id, clienteId: a.clienteId, entrega: `${tipoA(a.tipoAcaoId)?.nome || 'Ação'} · ${fmtDataDia(d)}${a.status === 'agendada' ? ' ' + a.inicio : ''}`, sub: uni(a.unidadeId)?.nome || '', data: d, resp: a.gestorNome || '', ops: [],
      venc: ks.includes('realizacao') || (a.status === 'realizada' && ks.length > 0 && d < addDias(h, -7)), problemas: ks.map(k => ({ tipo: PEND[k], texto: textoPend(a, k) })), resolver: { a: 'completar', id: a.id }, link: '#acao-' + a.id }); });
  const g = {};
  pendOutrosModulos().forEach(p => { const key = p.mod + ':' + p.ref; const x = g[key] || (g[key] = { mod: p.mod, chave: key, ref: p.ref, clienteId: p.clienteId, entrega: p.entrega || p.ref, sub: p.sub || '', data: p.data || '', resp: p.resp || '', ops: p.ops || [], venc: false, problemas: [], link: p.link, cli: p.cli, aba: p.aba });
    x.problemas.push({ tipo: p.tipo, texto: p.texto }); if (p.venc) x.venc = true; if (p.data && (!x.data || p.data < x.data)) x.data = p.data; });
  out.push(...Object.values(g));
  out.forEach(x => { const dd = x.data ? Math.round((d2u(x.data) - d2u(h)) / 864e5) : null; x.crit = x.venc || (dd != null && dd < 0) ? 'vencido' : dd != null && dd <= 7 ? 'proximo' : 'atencao'; });
  const ordem = { vencido: 0, proximo: 1, atencao: 2 };
  return out.sort((a, b) => ordem[a.crit] - ordem[b.crit] || (a.data || '9').localeCompare(b.data || '9'));
}
function contadorPendencias() { try { return agruparPendencias().length; } catch (e) { return 0; } }
function pmPadrao() { return { mod: '', clienteId: '', operadoraId: '', resp: '', tipo: '', crit: '', q: '', mais: false }; }
function paginaPendencias() {
  if (!ui.pm) ui.pm = pmPadrao();
  const f = ui.pm, T = agruparPendencias(), q = norm(f.q);
  const L = T.filter(x => (!f.mod || x.mod === f.mod) && (!f.clienteId || x.clienteId === f.clienteId) && (!f.operadoraId || x.ops.includes(f.operadoraId)) && (!f.resp || x.resp === f.resp) && (!f.tipo || x.problemas.some(p => p.tipo === f.tipo)) && (!f.crit || x.crit === f.crit) && (!q || norm(cli(x.clienteId)?.nome + ' ' + x.ref + ' ' + x.entrega).includes(q)));
  const nProb = L.reduce((s, x) => s + x.problemas.length, 0), tipos = [...new Set(T.flatMap(x => x.problemas.map(p => p.tipo)))].sort(), resps = [...new Set(T.map(x => x.resp).filter(Boolean))].sort();
  const mods = Object.keys(MOD_PEND).filter(m => T.some(x => x.mod === m) || (m === 'acoes' ? pode('pend_ver') : m === 'comites' ? pode('com_ver') : m === 'sinistro' ? pode('sin_ver') : ehAdm()));
  const chips = [['operadoraId', f.operadoraId && 'Operadora: ' + oper(f.operadoraId)?.nome], ['resp', f.resp && 'Responsável: ' + f.resp], ['tipo', f.tipo && 'Tipo: ' + f.tipo]].filter(c => c[1]);
  const item = x => { const c = cli(x.clienteId), dd = x.data ? relDias(x.data) : '';
    return `<article class="pm-it crit-${x.crit}"><div class="pm-a"><span class="tag">${MOD_PEND[x.mod]}</span><b>${esc(c?.nome || '—')}</b><span class="pm-e">${esc(x.entrega)}${x.sub ? ` · ${esc(x.sub)}` : ''}</span></div>
      <ul class="pm-p">${x.problemas.map(p => { const t = p.texto || '', tp = t.startsWith(p.tipo) ? t.slice(p.tipo.length).replace(/^[\s:—-]+/, '') : t; return `<li><b>${esc(p.tipo)}</b>${tp && tp !== p.tipo ? ` — ${esc(tp)}` : ''}</li>`; }).join('')}</ul>
      <div class="pm-d"><span>${x.data ? `${fmtData(x.data)} · ${dd}` : 'Sem data'}</span><span class="muted small">${x.resp ? 'Responsável: ' + esc(x.resp) : 'Sem responsável definido'}</span>
        ${x.resolver ? `<button class="btn btn-p btn-sm" data-a="${x.resolver.a}" data-id="${x.resolver.id}">Resolver pendência</button>` : `<a class="btn btn-p btn-sm" href="${x.link}" ${x.cli ? `data-a="pend-cli" data-id="${x.cli}"` : x.aba ? `data-a="pend-aba" data-v="${x.aba}"` : ''}>Resolver pendência</a>`}</div></article>`; };
  return `<div class="ph"><div><h1 class="pg-t">Central de Pendências</h1><p class="ph-sub">${L.length} ${L.length === 1 ? 'registro afetado' : 'registros afetados'} · ${nProb} ${nProb === 1 ? 'problema' : 'problemas'}${L.length !== T.length ? ` (de ${T.length} registros)` : ''}</p></div></div>
    <section class="fbar"><div class="search" style="min-width:220px;flex:1"><label for="pm_q" class="sr">Buscar</label>${IC_BUSCA}<input type="search" class="inp" id="pm_q" data-pm="q" value="${esc(f.q)}" placeholder="Buscar cliente ou registro"></div>
      <div class="seg" role="group" aria-label="Módulo"><button data-a="pm-set" data-k="mod" data-v="" class="${!f.mod ? 'on' : ''}">Todos</button>${mods.map(m => `<button data-a="pm-set" data-k="mod" data-v="${m}" class="${f.mod === m ? 'on' : ''}">${MOD_PEND[m]} <span class="tab-n">${T.filter(x => x.mod === m).length}</span></button>`).join('')}</div>
      <div class="fld" style="width:200px"><label for="pm_cli" class="sr">Cliente</label><select class="inp" id="pm_cli" data-pm="clienteId">${opts(cliOpts(c => T.some(x => x.clienteId === c.id)), f.clienteId, 'Todos os clientes')}</select></div>
      <div class="fld" style="width:200px"><label for="pm_crit" class="sr">Criticidade</label><select class="inp" id="pm_crit" data-pm="crit">${opts(Object.entries(CRIT).map(([k, v]) => [k, v[0]]), f.crit, 'Toda criticidade')}</select></div>
      <button class="btn ${chips.length ? 'btn-on' : ''}" data-a="pm-mais">${IC_FILTRO}Mais filtros${chips.length ? ` <span class="tab-n">${chips.length}</span>` : ''}</button>
      ${f.mais ? `<div class="fbar-mais"><div class="fld" style="width:200px"><label for="pm_op">Operadora</label><select class="inp" id="pm_op" data-pm="operadoraId">${opts(DB.operadoras.map(o => [o.id, o.nome]), f.operadoraId, 'Todas')}</select></div>
        <div class="fld" style="width:220px"><label for="pm_resp">Responsável</label><select class="inp" id="pm_resp" data-pm="resp">${opts(resps, f.resp, 'Todos')}</select></div>
        <div class="fld" style="width:300px"><label for="pm_tipo">Tipo de pendência</label><select class="inp" id="pm_tipo" data-pm="tipo">${opts(tipos, f.tipo, 'Todos')}</select></div></div>` : ''}
      ${chips.length ? `<div class="chipsbar">${chips.map(([k, t]) => `<span class="fchip"><span>${esc(t)}</span><button data-a="pm-set" data-k="${k}" data-v="" aria-label="Remover filtro ${esc(t)}">×</button></span>`).join('')}</div>` : ''}</section>
    ${L.length ? Object.keys(CRIT).map(k => { const I = L.filter(x => x.crit === k); return I.length ? `<section class="pm-g"><h2><span class="badge ${CRIT[k][1]}">${CRIT[k][0]}</span> <span class="muted small">${I.length}</span></h2>${I.map(item).join('')}</section>` : ''; }).join('')
      : `<div class="panel empty" style="margin-top:16px"><b>${T.length ? 'Nenhuma pendência para estes filtros.' : 'Nenhuma pendência aberta.'}</b>${T.length ? '<div style="margin-top:10px"><button class="btn" data-a="pm-limpar">Limpar filtros</button></div>' : ''}</div>`}`;
}
posRender.pendencias = () => {};
Object.assign(acoesClique, {
  'pm-set': el => { ui.pm[el.dataset.k] = el.dataset.v; render(); },
  'pm-mais': () => { ui.pm.mais = !ui.pm.mais; render(); },
  'pm-limpar': () => { ui.pm = pmPadrao(); render(); },
});
document.addEventListener('change', ev => { const t = ev.target; if (t.dataset.pm && ui.pm && t.dataset.pm !== 'q') { ui.pm[t.dataset.pm] = t.value; const id = t.id; render(); $('#' + id)?.focus(); } });
document.addEventListener('input', ev => { const t = ev.target; if (t.id === 'pm_q' && ui.pm) { ui.pm.q = t.value; clearTimeout(tBusca); tBusca = setTimeout(() => { const p = t.selectionStart; render(); const n = $('#pm_q'); if (n) { n.focus(); n.setSelectionRange(p, p); } }, 250); } });
/* ---- src/23_comites_carteira.js ---- */
/* ===================== Comitês: visão de carteira e planejamento anual (v7) ===================== */
function telaCarteiraCom() {
  const f = ui.com, ano = +f.ano, h = hojeSP(), M = h.slice(0, 7);
  const cls = DB.clientes.filter(c => (c.modulos?.comites || DB.comites.some(cm => cm.clienteId === c.id && cm.ano === ano)) && (!f.clienteId || c.id === f.clienteId) && (!f.curva || curvaCli(c) === f.curva)).sort((a, b) => a.nome.localeCompare(b.nome));
  const linhas = cls.map(c => {
    const L = DB.comites.filter(cm => cm.clienteId === c.id && cm.ano === ano && !cm.retirado), meta = metaComitesCli(c, ano), adic = L.filter(cm => cm.adicional).length; /* v8: meta por cliente (Bronze 2, Prata 3, Ouro 4); somente Odonto = sem meta */
    const prox = L.filter(cm => !entregue(cm) && !exclusaoOpAtiva(cm) && !falhaMastAtiva(cm)).sort((a, b) => (a.data || a.mesRef).localeCompare(b.data || b.mesRef))[0];
    const ap = L.filter(temApresentacao).length, em = L.filter(cm => entregue(cm) && !temApresentacao(cm)).length, imp = L.filter(cm => exclusaoOpAtiva(cm) || opIncompleta(cm)).length, mast = L.filter(falhaMastAtiva).length;
    return { c, L, meta, adic, prox, ap, em, imp, mast, inat: !cliComitesAtivo(c) };
  });
  const tot = linhas.reduce((s, x) => ({ prev: s.prev + x.L.length, ent: s.ent + x.ap + x.em, meta: s.meta + (x.meta || 0) }), { prev: 0, ent: 0, meta: 0 });
  return `<section class="fbar"><div class="fld" style="width:110px"><label for="cmf_ano" class="sr">Ano</label><select class="inp" id="cmf_ano" data-cm="ano">${opts(anosComites().map(a => [a, a]), f.ano, null)}</select></div>
      <div class="fld" style="width:240px"><label for="cmf_cli" class="sr">Cliente</label><select class="inp" id="cmf_cli" data-cm="clienteId">${opts(cliOpts(c => c.modulos?.comites || DB.comites.some(x => x.clienteId === c.id)), f.clienteId, 'Todos os clientes')}</select></div>
      <div class="fld" style="width:190px"><label for="cmf_curva" class="sr">Classificação</label><select class="inp" id="cmf_curva" data-cm="curva">${opts(CURVAS, f.curva, 'Toda classificação')}</select></div></section>
    <div class="kpis" style="margin-top:16px">${[['Clientes acompanhados', linhas.length], ['Meta anual', ano >= REGRA_COMITE.inicio ? tot.meta : '—', ano >= REGRA_COMITE.inicio ? 'soma das metas por cliente; adicionais aprovados não alteram a meta' : 'regra de metas a partir de 2027'], ['Comitês previstos', tot.prev], ['Entregues', tot.ent, 'apresentados ou por e-mail']].map(([l, v, s]) => `<div class="kpi"><span>${l}</span><b>${v}</b>${s ? `<small>${s}</small>` : ''}</div>`).join('')}</div>
    <div class="panel"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Cliente</th><th>Classificação</th><th class="num">Meta anual</th><th class="num">Previstos</th><th class="num">Apresentados</th><th class="num">Por e-mail</th><th>Próximo comitê</th><th>Preparação</th><th>Impedimentos</th></tr></thead><tbody>
    ${linhas.map(x => `<tr class="click" data-a="cm-cart" data-id="${x.c.id}"><td><b>${esc(x.c.nome)}</b>${x.inat ? '<div class="l2">Comitês inativos</div>' : ''}</td><td>${badgeCurva(curvaCli(x.c))}</td><td class="num">${x.meta === 0 ? '<span class="muted" title="Cliente sem contrato de Saúde ativo: Odonto não tem meta de comitês">sem meta</span>' : x.meta ?? (ano < REGRA_COMITE.inicio ? '<span class="muted">sem regra</span>' : '—')}</td><td class="num">${x.L.length}${x.adic ? `<div class="l2">${x.adic} adicional${x.adic > 1 ? 'is' : ''}</div>` : ''}</td><td class="num">${x.ap}</td><td class="num">${x.em}</td>
      <td>${x.prox ? `<a href="#comite-${x.prox.id}">${quandoCom(x.prox)}</a><div class="l2">${badgeCom(x.prox)}</div>` : '<span class="muted">Nenhum em aberto</span>'}</td>
      <td>${x.prox ? `<span class="prep"><i style="width:${CHECK_COM.filter(([k]) => x.prox.checklist[k]?.ok).length * 25}%"></i></span> ${CHECK_COM.filter(([k]) => x.prox.checklist[k]?.ok).length}/4` : '—'}</td>
      <td>${x.imp || x.mast ? [x.imp ? `<span class="badge st-cancelada">${x.imp} operadora</span>` : '', x.mast ? `<span class="badge st-cancelada">${x.mast} Mast</span>` : ''].join(' ') : '<span class="muted">—</span>'}</td></tr>`).join('') || '<tr><td colspan="9" class="muted">Nenhum cliente com Comitês neste ano.</td></tr>'}</tbody></table></div></div>
    <p class="rule-note" style="margin-top:10px">Clique em um cliente para ver os comitês dele no detalhamento. Próximo comitê: o primeiro ainda sem resultado.</p>`;
}
Object.assign(acoesClique, { 'cm-cart': (el, ev) => { if (ev.target.closest('a')) return; ui.com.clienteId = el.dataset.id; ui.com.tab = 'lista'; render(); } });
/* ---- src/24_contratos.js ---- */
/* ===================== v7.1 · Cliente → Operadoras → Contratos ===================== */
/* Cada contrato tem identificação, modalidade padronizada, unidades, vigência, data de renovação própria, break-even, situação e observações.
   A data de renovação/aniversário é distinta do início da vigência original. Quando não informada, é derivada do início (marcada para conferência). */
/* v8.0: somente contratos de Saúde; objetivo 5 meses antes da renovação; janela aceita de 4 a 6 meses antes (substitui a janela de 6 a 1 mês). */
const JANELA_RENOV = { de: 6, ate: 4 };
const kSaude = k => k?.produto === 'saude';
const modalidadesContr = () => (DB.config.modalidadesContr = DB.config.modalidadesContr || []);
const modalidadeNome = id => modalidadesContr().find(m => m.id === id)?.nome || '';
const kAtivo = k => k && k.ativo !== false;
function renovacaoEm(k, ano) {
  if (!k) return ''; const base = k.renovacao || k.inicioVigencia; if (!base) return '';
  const d = `${ano}-${base.slice(5)}`, r = dataValidaTxt(d) ? d : `${ano}-02-28`;
  if (k.fimVigencia && r > k.fimVigencia) return '';
  return r;
}
function proximaRenovacao(k, ref) { ref = ref || hojeSP(); if (!k || !(k.renovacao || k.inicioVigencia)) return ''; const a = +ref.slice(0, 4); let d = renovacaoEm(k, a); if (!d || d < ref) d = renovacaoEm(k, a + 1); return d || ''; }
const renovDerivada = k => !k.renovacao && !!k.inicioVigencia;
/* ----- Renovações e cobertura pelos comitês ----- */
function renovacoesCli(cid, ano) {
  const c = cli(cid);
  return contratosCli(cid).filter(kAtivo).filter(kSaude).map(k => {
    const r = renovacaoEm(k, ano); if (!r) return null;
    const de = addMesYM(ym(r), -JANELA_RENOV.de), ate = addMesYM(ym(r), -JANELA_RENOV.ate);
    const cms = DB.comites.filter(cm => cm.clienteId === cid && !cm.retirado && (cm.contratoIds || []).includes(k.id) && cm.mesRef >= de && cm.mesRef <= ate).sort((a, b) => a.mesRef.localeCompare(b.mesRef));
    const rev = DB.renovRevisoes.find(x => x.contratoId === k.id && x.renovacao === r);
    return { k, r, de, ate, cms, ref: c?.contratoRefId === k.id, ok: cms.length > 0, rev };
  }).filter(Boolean).sort((a, b) => a.r.localeCompare(b.r));
}
const renovAtencao = x => !x.ok && !x.rev && x.r >= hojeSP();
function txtRenov(x) {
  return x.ok ? `Contemplada por ${x.cms.map(cm => `${cm.id} (${fmtMes(cm.mesRef)})`).join(', ')}` : x.rev ? `Revisada: ${x.rev.decisao}` : x.r < hojeSP() ? `Renovação já ocorrida, sem comitê na janela (${fmtMes(x.de)} a ${fmtMes(x.ate)})` : `Nenhum comitê contempla este contrato entre ${fmtMes(x.de)} e ${fmtMes(x.ate)}`;
}
function blocoRenovacoes(cid, ano, compacto) {
  const R = renovacoesCli(cid, ano); if (!R.length) return '<p class="muted small">Nenhuma renovação de contrato ativo neste ano.</p>';
  const g = pode('com_gerenciar');
  return `<ul class="rn-l ${compacto ? 'cmp' : ''}">${R.map(x => `<li class="${x.ok ? 'ok' : x.rev || !renovAtencao(x) ? 'rv' : 'at'}"><span class="rn-d">${fmtData(x.r)}</span><span class="rn-k"><b>${esc(nomeContrato(x.k))}</b>${x.ref ? ' <span class="badge st-agendada nodot">referência</span>' : ''}${renovDerivada(x.k) ? ' <span class="tag" title="Data de renovação não cadastrada; derivada do início da vigência">conferir data</span>' : ''}</span>
    <span class="rn-s">${renovAtencao(x) ? '<span class="badge st-pendente">Revisar</span> ' : ''}${esc(txtRenov(x))}${x.rev ? `<span class="l2">${esc(x.rev.por)} · ${fmtDataHora(x.rev.em)}${x.rev.obs ? ' · ' + esc(x.rev.obs) : ''}</span>` : ''}</span>
    ${g && !x.ok && x.r >= hojeSP() ? `<button class="linkbtn" data-a="rn-rev" data-k="${x.k.id}" data-r="${x.r}">${x.rev ? 'Alterar revisão' : 'Registrar revisão'}</button>` : ''}</li>`).join('')}</ul>`;
}
function modalRevRenov(kid, r) {
  const k = contr(kid), x = DB.renovRevisoes.find(z => z.contratoId === kid && z.renovacao === r);
  const OPC = ['Coberta por outro comitê do cliente (registrar no comitê)', 'Comitê adicional será incluído com justificativa', 'Não exige comitê específico', 'Outro'];
  modalForm(`Renovação de ${esc(nomeContrato(k))} · ${fmtData(r)}`, `<p class="full hint">Nenhum comitê previsto contempla este contrato de Saúde na janela de ${JANELA_RENOV.ate} a ${JANELA_RENOV.de} meses antes da renovação. O sistema não cria comitê automaticamente; registre a decisão do time.</p>
    ${fld('rr_dec', 'Decisão', `<select class="inp" id="rr_dec">${opts(OPC.map(o => [o, o]), x?.decisao || '')}</select>`, { req: 1, cls: 'full' })}${fld('rr_obs', 'Justificativa', `<textarea class="inp" id="rr_obs" maxlength="400">${esc(x?.obs || '')}</textarea>`, { req: 1, cls: 'full' })}`, () => {
    const e = {}; if (!mv('rr_dec')) e.rr_dec = 'Selecione.'; if (mv('rr_obs').length < 10) e.rr_obs = 'Justifique (mínimo de 10 caracteres).'; if (mostrarErros(e, $('#modalRoot'))) return false;
    const novo = { contratoId: kid, renovacao: r, decisao: mv('rr_dec'), obs: mv('rr_obs'), em: new Date().toISOString(), por: usr().nome };
    if (x) Object.assign(x, novo); else DB.renovRevisoes.push(novo);
    histCli(cli(k.clienteId), 'Planejamento de Comitês', `Renovação de ${nomeContrato(k)} em ${fmtData(r)} revisada: ${novo.decisao}. ${novo.obs}`); toast('Revisão registrada.'); return true;
  });
}
/* ----- Cadastro do contrato ----- */
function modalContrato(k, clienteId) {
  const n = !k; k = k || { produto: '', sinistro: null, baseAberta: null, operadoraId: '', numero: '', modalidadeId: '', unidadeIds: [], inicioVigencia: '', fimVigencia: '', renovacao: '', breakEven: null, ativo: true, obs: '' };
  const cid = n ? clienteId : k.clienteId, us = DB.unidades.filter(u => u.clienteId === cid);
  const cSin = !!cli(cid)?.modulos?.sinistro;
  modalForm(n ? 'Novo contrato' : `Editar contrato · ${esc(nomeContrato(k))}`, `<div class="fld full"><span class="lbl">Produto <span class="req">*</span></span><div class="radios" id="ct_prod">${Object.entries(PRODUTOS).map(([v, t]) => `<label><input type="radio" name="ct_prod" value="${v}" ${k.produto === v ? 'checked' : ''}> ${t}</label>`).join('')}</div>${!n && !k.produto ? '<div class="hint" style="color:var(--warn)">Contrato anterior à classificação por produto: informe se é Saúde ou Odonto. Nada foi presumido.</div>' : '<div class="hint">Saúde e Odonto da mesma operadora são contratos separados, com condições próprias.</div>'}<div class="err-msg" id="err_ct_prod"></div></div>` + fld('ct_op', 'Operadora', `<select class="inp" id="ct_op">${opts(DB.operadoras.filter(o => o.ativo || o.id === k.operadoraId).map(o => [o.id, o.nome]), k.operadoraId)}</select>`, { req: 1, cls: 'c6' }) +
    fld('ct_num', 'Contrato ou apólice', `<input class="inp" id="ct_num" value="${esc(k.numero || '')}" maxlength="40">`, { req: 1, cls: 'c6' }) +
    fld('ct_mod', 'Modelo/modalidade contratual', `<select class="inp" id="ct_mod">${opts(modalidadesContr().filter(m => m.ativo || m.id === k.modalidadeId).map(m => [m.id, m.nome]), k.modalidadeId, 'Não informada')}</select>`, { cls: 'c6', hint: 'Lista padronizada em Cadastros › Operadoras.' }) +
    fld('ct_be', 'Break-even (%)', `<input class="inp num" id="ct_be" inputmode="decimal" value="${k.breakEven != null ? String(k.breakEven).replace('.', ',') : ''}">`, { cls: 'c6', hint: 'Próprio deste contrato. Sem valor: Sinistro Linear fica “a revisar”.' }) +
    `<div class="fld full"><span class="lbl">Unidades ou grupos abrangidos</span><div class="radios">${us.map(u => `<label class="check"><input type="checkbox" data-ctu="${u.id}" ${(k.unidadeIds || []).includes(u.id) ? 'checked' : ''}> ${esc(u.nome)}</label>`).join('') || '<span class="muted">Cliente sem unidades cadastradas</span>'}</div><div class="hint">Nenhuma marcada = todas as unidades.</div></div>` +
    fld('ct_ini', 'Início da vigência original', `<input type="date" class="inp" id="ct_ini" value="${k.inicioVigencia || ''}">`, { cls: 'c4' }) +
    fld('ct_fim', 'Fim da vigência', `<input type="date" class="inp" id="ct_fim" value="${k.fimVigencia || ''}">`, { cls: 'c4', hint: 'Quando aplicável.' }) +
    fld('ct_ren', 'Data de renovação/aniversário', `<input type="date" class="inp" id="ct_ren" value="${k.renovacao || ''}">`, { req: 1, cls: 'c4', hint: 'Dia e mês valem para todos os anos.' }) +
    fld('ct_obs', 'Observações', `<textarea class="inp" id="ct_obs" maxlength="400">${esc(k.obs || '')}</textarea>`, { cls: 'full' }) +
    `<div class="fld full"><span class="lbl">Participa do acompanhamento mensal de sinistralidade? <span class="req">*</span></span><div class="radios">${[['sim', 'Sim'], ['nao', 'Não']].map(([v, t]) => `<label><input type="radio" name="ct_sin" value="${v}" ${(k.sinistro === true && v === 'sim') || (k.sinistro === false && v === 'nao') ? 'checked' : ''}> ${t}</label>`).join('')}</div><div class="hint">Escolha obrigatória; nada é presumido. Somente contratos com “Sim” geram obrigações mensais.${cSin ? '' : ' Atenção: o cliente ainda não participa do módulo de Sinistralidade (ver Participação); enquanto isso, nenhuma obrigação é gerada.'}</div><div class="err-msg" id="err_ct_sin"></div></div>` +
    `<div class="fld full" id="ct_ba_w" ${k.produto === 'odonto' ? 'hidden' : ''}><span class="lbl">Operadora disponibiliza base aberta? <span class="req">*</span> <span class="muted small">(Saúde)</span></span><div class="radios">${[['sim', 'Sim'], ['nao', 'Não']].map(([v, t]) => `<label><input type="radio" name="ct_ba" value="${v}" ${(k.baseAberta === true && v === 'sim') || (k.baseAberta === false && v === 'nao') ? 'checked' : ''}> ${t}</label>`).join('')}</div><div class="hint">Com “Sim”, a base aberta passa a ser exigida nas próximas obrigações deste contrato. Pode ser alterada quando a operadora mudar ou liberar depois; obrigações já geradas mantêm a regra registrada.</div><div class="err-msg" id="err_ct_ba"></div></div>` +
    `<div class="full"><label class="check"><input type="checkbox" id="ct_ativo" ${k.ativo !== false ? 'checked' : ''}> Contrato ativo</label></div>
    <div class="full" id="ct_inat" ${k.ativo !== false ? 'hidden' : ''}>${n ? '' : fld('ct_mot', 'Motivo da inativação ou reativação', `<input class="inp" id="ct_mot" maxlength="200">`, { cls: 'full', hint: 'Obrigatório ao mudar a situação. Registros já criados são preservados.' })}</div>`, () => {
    const sinV = $('input[name=ct_sin]:checked')?.value, baV = $('input[name=ct_ba]:checked')?.value;
    const d = { produto: $('input[name=ct_prod]:checked')?.value || '', sinistro: sinV === 'sim' ? true : sinV === 'nao' ? false : null, baseAberta: baV === 'sim' ? true : baV === 'nao' ? false : null, operadoraId: mv('ct_op'), numero: mv('ct_num'), modalidadeId: mv('ct_mod'), inicioVigencia: mv('ct_ini'), fimVigencia: mv('ct_fim'), renovacao: mv('ct_ren'), obs: mv('ct_obs'), ativo: $('#ct_ativo').checked }, bv = mv('ct_be'), e = {};
    d.unidadeIds = $$('[data-ctu]:checked').map(x => x.dataset.ctu); d.breakEven = bv ? parseValor(bv) : null;
    if (!d.produto) e.ct_prod = 'Informe o produto: Saúde ou Odonto.'; if (d.sinistro === null) e.ct_sin = 'Escolha Sim ou Não.';
    if (d.produto === 'odonto') d.baseAberta = null; else if (d.produto === 'saude' && d.baseAberta === null) e.ct_ba = 'Escolha Sim ou Não.'; if (!d.operadoraId) e.ct_op = 'Selecione.'; if (!d.numero) e.ct_num = 'Informe a identificação.'; if (!d.renovacao) e.ct_ren = 'Informe a data de renovação/aniversário.';
    if (bv && (isNaN(d.breakEven) || d.breakEven <= 0 || d.breakEven > 200)) e.ct_be = 'Percentual inválido.';
    if (d.inicioVigencia && d.fimVigencia && d.fimVigencia < d.inicioVigencia) e.ct_fim = 'Fim anterior ao início.';
    if (DB.contratos.some(x => x !== k && x.clienteId === cid && x.operadoraId === d.operadoraId && x.produto === d.produto && norm(x.numero) === norm(d.numero))) e.ct_num = 'Já existe contrato com esta identificação para esta operadora e produto.';
    const mudouSit = !n && (k.ativo !== false) !== d.ativo; if (mudouSit && mv('ct_mot').length < 5) { $('#ct_inat').hidden = false; e.ct_mot = 'Informe o motivo.'; }
    if (mostrarErros(e, $('#modalRoot'))) return false;
    const c = cli(cid), em = new Date().toISOString();
    if (n) { const nk = { id: 'k' + Date.now().toString(36), clienteId: cid, ...d, hist: [{ em, por: usr().nome, texto: 'Contrato incluído.' }] }; DB.contratos.push(nk); histCli(c, 'Contrato', `Incluído: ${nomeContrato(nk)}.`); if (!c.contratoRefId) c.contratoRefId = nk.id; }
    else {
      const rot = { produto: 'produto', baseAberta: 'base aberta da operadora', sinistro: 'acompanhamento de sinistralidade', operadoraId: 'operadora', numero: 'identificação', modalidadeId: 'modalidade', inicioVigencia: 'início da vigência', fimVigencia: 'fim da vigência', renovacao: 'renovação', obs: 'observações', ativo: 'situação', unidadeIds: 'unidades', breakEven: 'break-even' };
      const val = (x, v) => x === 'produto' ? (PRODUTOS[v] || 'a classificar') : x === 'sinistro' ? (v ? 'participa' : 'não participa') : x === 'baseAberta' ? (v === true ? 'disponibiliza' : v === false ? 'não disponibiliza' : '—') : x === 'operadoraId' ? oper(v)?.nome : x === 'modalidadeId' ? modalidadeNome(v) : x === 'ativo' ? (v ? 'ativo' : 'inativo') : x === 'unidadeIds' ? (v.length ? v.map(u => uni(u)?.nome).join(', ') : 'todas') : /Vigencia|renovacao/.test(x) ? (v ? fmtData(v) : '') : v;
      const mud = Object.keys(d).filter(x => JSON.stringify(k[x] ?? '') !== JSON.stringify(d[x] ?? ''));
      if (mud.length) { const t = mud.map(x => `${rot[x]}: ${val(x, k[x] ?? '') || '—'} → ${val(x, d[x] ?? '') || '—'}`).join('; ') + (mudouSit ? `. Motivo: ${mv('ct_mot')}` : ''); k.hist = [...(k.hist || []), { em, por: usr().nome, texto: t }]; histCli(c, 'Contrato', `${nomeContrato(k)} — ${t}. Registros já criados mantêm os valores usados.`); }
      Object.assign(k, d);
    }
    toast('Contrato salvo.'); return true;
  });
}
document.addEventListener('change', ev => { if (ev.target.id === 'ct_ativo' && $('#ct_inat')) $('#ct_inat').hidden = false; if (ev.target.name === 'ct_prod' && $('#ct_ba_w')) $('#ct_ba_w').hidden = ev.target.value === 'odonto'; });
/* ----- Seção do cliente: contratos organizados por operadora ----- */
function secaoContratosCli(c) {
  const g = pode('cad_gerenciar'), ks = contratosCli(c.id), h = hojeSP(), ano = +h.slice(0, 4);
  const ops = [...new Set(ks.map(k => k.operadoraId))].sort((a, b) => (oper(a)?.nome || '').localeCompare(oper(b)?.nome || ''));
  const ativos = ks.filter(kAtivo);
  const linha = k => `<tr class="${kAtivo(k) ? '' : 'inativo'}"><td>${badgeProd(k)} <b>${esc(k.numero || '—')}</b>${tagDemo(k)}${c.contratoRefId === k.id ? '<div><span class="badge st-agendada nodot">Contrato de referência dos Comitês</span></div>' : ''}</td><td>${esc(modalidadeNome(k.modalidadeId)) || '<span class="muted">não informada</span>'}</td>
    <td>${(k.unidadeIds || []).length ? esc(k.unidadeIds.map(u => uni(u)?.nome).join(', ')) : 'Todas'}</td><td class="nowrap">${k.inicioVigencia ? fmtData(k.inicioVigencia) : '—'}${k.fimVigencia ? ` a ${fmtData(k.fimVigencia)}` : ''}</td>
    <td class="nowrap">${kAtivo(k) && proximaRenovacao(k, h) ? fmtData(proximaRenovacao(k, h)) : '—'}${renovDerivada(k) ? '<div class="l2">derivada do início · conferir</div>' : ''}</td><td class="num">${k.breakEven != null ? fmtPctV(k.breakEven) : '<span class="badge st-pendente">Não cadastrado</span>'}</td>
    <td>${kAtivo(k) ? 'Ativo' : '<span class="badge st-cancelada nodot">Inativo</span>'}<div class="l2">${k.sinistro === true ? 'Sinistralidade: participa' : k.sinistro === false ? 'Sinistralidade: não participa' : 'Sinistralidade: <b>a definir</b>'}</div>${k.produto === 'saude' ? `<div class="l2">Base aberta: ${k.baseAberta === true ? 'disponibilizada' : k.baseAberta === false ? 'não disponibilizada' : '<b>a definir</b>'}</div>` : ''}${k.obs ? `<div class="l2">${esc(k.obs)}</div>` : ''}</td>
    ${g ? `<td class="act"><div class="ct-ac"><button class="btn btn-sm" data-a="ct-editar" data-id="${k.id}">Editar</button>${(k.hist || []).length ? `<button class="btn btn-sm btn-g" data-a="ct-hist" data-id="${k.id}">Histórico</button>` : ''}${kAtivo(k) && c.contratoRefId !== k.id ? `<button class="linkbtn" data-a="ct-ref" data-id="${k.id}">Usar como referência</button>` : ''}</div></td>` : ''}</tr>`;
  const semProd = ks.filter(k => !k.produto);
  return `<div class="sec"><div class="sec-h"><h2>Operadoras e contratos <span class="muted small">· ${new Set(ativos.map(k => k.operadoraId)).size} operadora(s) e ${ativos.length} contrato(s) ativos${ativos.length ? ' (' + resumoProdutos(ativos) + ')' : ''}</span></h2>${g ? `<button class="btn btn-sm btn-p" data-a="ct-novo" data-id="${c.id}">${IC.mais}Novo contrato</button>` : ''}</div>
    ${semProd.length ? `<div class="alert alert-warn" style="margin-bottom:10px"><b>${semProd.length} contrato(s) sem produto.</b> Classifique cada um como Saúde ou Odonto em “Editar”. O sistema não atribui produto automaticamente.</div>` : ''}
    ${ks.length ? ops.map(o => { const L = ks.filter(k => k.operadoraId === o).sort((a, b) => (kAtivo(b) - kAtivo(a)) || (a.produto || 'z').localeCompare(b.produto || 'z') || (a.numero || '').localeCompare(b.numero || '')); return `<div class="ct-op"><h3>${esc(oper(o)?.nome || 'Operadora?')} <span class="muted small">· ${L.length} contrato(s)</span></h3>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Produto · contrato/apólice</th><th>Modalidade</th><th>Unidades</th><th>Vigência</th><th>Próxima renovação</th><th class="num">Break-even</th><th>Situação</th>${g ? '<th class="act"></th>' : ''}</tr></thead><tbody>${L.map(linha).join('')}</tbody></table></div></div>`; }).join('')
      + `<h3 class="ig-h" style="margin-top:14px">Renovações de Saúde de ${ano} e de ${ano + 1} e cobertura pelos Comitês</h3>${c.modulos?.comites ? [ano, ano + 1].map(a => `<div class="small muted" style="margin:6px 0 2px">${a}</div>${blocoRenovacoes(c.id, a)}`).join('') : '<p class="muted small">Cliente sem acompanhamento de Comitês.</p>'}
      <p class="hint" style="margin-top:6px">O contrato de referência orienta o comitê previsto 5 meses antes da renovação. Somente contratos de Saúde entram na regra de antecedência: objetivo de 5 meses antes da renovação, janela aceita de ${JANELA_RENOV.ate} a ${JANELA_RENOV.de} meses antes. Contratos de Odonto não geram alerta de comitê por renovação. Um mesmo comitê atende vários contratos quando os contempla e está na janela de cada um. Nenhum comitê é criado automaticamente.</p>`
      : '<p class="muted">Nenhum contrato cadastrado.</p>'}</div>`;
}
const badgeProd = k => k?.produto ? `<span class="badge nodot pr-${k.produto}">${PRODUTOS[k.produto]}</span>` : '<span class="badge st-pendente">Produto a classificar</span>';
function resumoProdutos(ks) { const n = p => ks.filter(k => (k.produto || '') === p).length; return [n('saude') && `Saúde ${n('saude')}`, n('odonto') && `Odonto ${n('odonto')}`, n('') && `${n('')} a classificar`].filter(Boolean).join(' · '); }
function detalheClienteExtra(c) {
  ensureCli(c);
  const g = pode('cad_gerenciar'), inat = pode('cad_inativar'), s = situacaoCli(c);
  const revs = revisoesInativacao().filter(x => x.c === c);
  return `<div class="sec"><div class="sec-h"><h2>Situação e participação</h2><div class="actions">${g ? `<button class="btn btn-sm" data-a="cli-part" data-id="${c.id}">Editar participação e Relacionamento</button>` : ''}${inat ? `<button class="btn btn-sm" data-a="cli-inativar" data-id="${c.id}">Inativar</button>${(c.inativacoes || []).some(i => !i.reativacao) ? `<button class="btn btn-sm" data-a="cli-reativar" data-id="${c.id}">Reativar</button>` : ''}` : ''}</div></div>
    <dl class="kv"><div><dt>Situação cadastral</dt><dd><span class="badge ${s.cls}">${s.t}</span></dd></div><div><dt>Curva</dt><dd>${badgeCurva(curvaCli(c))}</dd></div>
    <div><dt>Participação nos módulos</dt><dd>${Object.entries(MODULOS).map(([k, t]) => `${c.modulos[k] ? '✓' : '—'} ${t}`).join('<br>')}</dd></div>
    <div><dt>Responsável de Relacionamento</dt><dd>${esc(c.relacionamento.nome || '—')}<div class="l2">${esc([c.relacionamento.tel, c.relacionamento.email].filter(Boolean).join(' · '))}</div></dd></div></dl>
    ${revs.length ? `<div class="alert alert-warn" style="margin-top:12px"><b>${revs.length} compromisso(s) futuro(s) aguardando revisão após inativação.</b><table class="tbl" style="margin-top:8px;background:#fff"><tbody>${revs.map(r => `<tr><td>${ROT_COMP[r.x.tipo]}</td><td><a href="#${r.x.tipo === 'acao' ? 'acao' : r.x.tipo === 'comite' ? 'comite' : 'sin'}-${r.x.id}">${esc(descComp(r.x))}</a></td>
      <td class="act nowrap">${ehAdm() || (r.x.tipo === 'acao' ? pode('acoes_cancelar') : r.x.tipo === 'sin' ? pode('sin_gerenciar') : false) ? `<button class="btn btn-sm" data-a="rv-manter" data-c="${c.id}" data-i="${r.ii}" data-x="${r.xi}">Manter</button> ${r.x.tipo === 'acao' ? `<a class="btn btn-sm" href="#acao-${r.x.id}">Abrir para cancelar</a>` : `<button class="btn btn-sm btn-d" data-a="rv-retirar" data-c="${c.id}" data-i="${r.ii}" data-x="${r.xi}">Retirar</button>`}` : '<span class="muted small">revisão do ADM</span>'}</td></tr>`).join('')}</tbody></table></div>` : ''}</div>
  ${secaoContratosCli(c)}
  <div class="sec"><div class="sec-h"><h2>Histórico cadastral</h2></div>${c.histCad.length ? `<ul class="hist">${c.histCad.slice().reverse().map(x => `<li><b>${esc(x.tipo)}</b> — ${esc(x.texto)}<div class="l2">${fmtDataHora(x.em)} · ${esc(x.por)}</div></li>`).join('')}</ul>` : '<p class="muted">Sem registros.</p>'}</div>`;
}
/* ----- Modalidades padronizadas (Cadastros › Operadoras) ----- */
function listaOperadoras() {
  const g = pode('cad_gerenciar'), M = modalidadesContr();
  return `<div class="panel"><div class="tbl-foot" style="border-top:0;border-bottom:1px solid var(--border)"><span>${DB.operadoras.length} operadoras</span>${g ? `<button class="btn btn-p btn-sm" data-a="op-novo">${IC.mais}Nova operadora</button>` : ''}</div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Operadora</th><th class="num">Clientes</th><th class="num">Contratos ativos</th><th>Regra de prazo da sinistralidade</th><th>Situação</th>${g ? '<th class="act"></th>' : ''}</tr></thead><tbody>
    ${DB.operadoras.map(o => { const K = DB.contratos.filter(k => k.operadoraId === o.id); return `<tr><td><b>${esc(o.nome)}</b>${tagDemo(o)}</td><td class="num">${new Set(K.map(k => k.clienteId)).size}</td><td class="num">${K.filter(kAtivo).length}</td><td>${ehAmil(o) ? 'Dia 10 do mês de referência (dia útil seguinte, se necessário)' : '7 dias úteis após bases completas'}</td><td>${o.ativo ? 'Ativa' : '<span class="muted">Inativa</span>'}</td>${g ? `<td class="act"><button class="btn btn-sm" data-a="op-editar" data-id="${o.id}">Editar</button></td>` : ''}</tr>`; }).join('') || '<tr><td colspan="6" class="muted">Nenhuma operadora.</td></tr>'}</tbody></table></div></div>
    <div class="panel" style="margin-top:14px"><div class="sec" style="border-top:0"><div class="sec-h"><h2>Modelos/modalidades contratuais</h2>${g ? `<button class="btn btn-sm" data-a="md-novo">${IC.mais}Nova modalidade</button>` : ''}</div>
    <p class="hint" style="margin-bottom:8px">Lista padronizada usada no cadastro dos contratos.${M.some(m => m.inicial) ? ' A lista inicial é uma sugestão para validação do time; ajuste os nomes conforme os contratos reais.' : ''}</p>
    <ul class="hist">${M.map(m => `<li><b>${esc(m.nome)}</b> · ${DB.contratos.filter(k => k.modalidadeId === m.id).length} contrato(s)${m.ativo ? '' : ' · <span class="muted">inativa</span>'}${g ? ` <button class="linkbtn" data-a="md-editar" data-id="${m.id}">editar</button>` : ''}</li>`).join('')}</ul></div></div>`;
}
function modalModalidade(m) {
  const n = !m; m = m || { nome: '', ativo: true };
  modalForm(n ? 'Nova modalidade contratual' : 'Editar modalidade', fld('md_nome', 'Nome', `<input class="inp" id="md_nome" value="${esc(m.nome)}" maxlength="60">`, { req: 1, cls: 'full' }) + `<div class="full"><label class="check"><input type="checkbox" id="md_ativo" ${m.ativo ? 'checked' : ''}> Ativa</label></div>`, () => {
    const nome = mv('md_nome'); if (mostrarErros(!nome ? { md_nome: 'Informe o nome.' } : modalidadesContr().some(x => x !== m && norm(x.nome) === norm(nome)) ? { md_nome: 'Já cadastrada.' } : {}, $('#modalRoot'))) return false;
    if (n) modalidadesContr().push({ id: 'md' + Date.now().toString(36), nome, ativo: $('#md_ativo').checked }); else Object.assign(m, { nome, ativo: $('#md_ativo').checked, inicial: false });
    toast('Modalidade salva.'); return true;
  });
}
/* ----- Carteira de Comitês com estrutura contratual ----- */
function telaCarteiraCom() {
  const f = ui.com, ano = +f.ano, h = hojeSP();
  const cls = DB.clientes.filter(c => (c.modulos?.comites || DB.comites.some(cm => cm.clienteId === c.id && cm.ano === ano)) && (!f.clienteId || c.id === f.clienteId) && (!f.curva || curvaCli(c) === f.curva)).sort((a, b) => a.nome.localeCompare(b.nome));
  const linhas = cls.map(c => {
    const L = DB.comites.filter(cm => cm.clienteId === c.id && cm.ano === ano && !cm.retirado), meta = L.find(cm => cm.metaAnual)?.metaAnual ?? null;
    const prox = L.filter(cm => !entregue(cm) && !exclusaoOpAtiva(cm) && !falhaMastAtiva(cm)).sort((a, b) => (a.data || a.mesRef).localeCompare(b.data || b.mesRef))[0];
    const ap = L.filter(temApresentacao).length, em = L.filter(cm => entregue(cm) && !temApresentacao(cm)).length, imp = L.filter(cm => exclusaoOpAtiva(cm) || opIncompleta(cm)).length, mast = L.filter(falhaMastAtiva).length;
    const ks = contratosCli(c.id).filter(kAtivo), R = c.modulos?.comites ? renovacoesCli(c.id, ano) : [], prRen = ks.map(k => ({ k, d: proximaRenovacao(k, h) })).filter(x => x.d).sort((a, b) => a.d.localeCompare(b.d))[0];
    return { c, L, meta, prox, ap, em, imp, mast, inat: !cliComitesAtivo(c), nOps: new Set(ks.map(k => k.operadoraId)).size, nK: ks.length, R, aten: R.filter(renovAtencao), prRen };
  });
  const tot = linhas.reduce((s, x) => ({ prev: s.prev + x.L.length, ent: s.ent + x.ap + x.em, meta: s.meta + (x.meta || 0), aten: s.aten + x.aten.length }), { prev: 0, ent: 0, meta: 0, aten: 0 });
  return `<section class="fbar"><div class="fld" style="width:110px"><label for="cmf_ano" class="sr">Ano</label><select class="inp" id="cmf_ano" data-cm="ano">${opts(anosComites().map(a => [a, a]), f.ano, null)}</select></div>
      <div class="fld" style="width:240px"><label for="cmf_cli" class="sr">Cliente</label><select class="inp" id="cmf_cli" data-cm="clienteId">${opts(cliOpts(c => c.modulos?.comites || DB.comites.some(x => x.clienteId === c.id)), f.clienteId, 'Todos os clientes')}</select></div>
      <div class="fld" style="width:190px"><label for="cmf_curva" class="sr">Classificação</label><select class="inp" id="cmf_curva" data-cm="curva">${opts(CURVAS, f.curva, 'Toda classificação')}</select></div></section>
    <div class="kpis k5" style="margin-top:16px">${[['Clientes acompanhados', linhas.length], ['Meta anual', ano >= REGRA_COMITE.inicio ? tot.meta : '—', ano >= REGRA_COMITE.inicio ? 'soma das metas dos clientes' : 'regra de metas a partir de 2027'], ['Comitês previstos', tot.prev], ['Entregues', tot.ent, 'apresentados ou material enviado'], ['Renovações a revisar', tot.aten, `não contempladas por comitê em ${ano}`]].map(([l, v, s]) => `<div class="kpi"><span>${l}</span><b>${v}</b>${s ? `<small>${s}</small>` : ''}</div>`).join('')}</div>
    <div class="panel"><div class="tbl-wrap"><table class="tbl tbl-cart"><thead><tr><th>Cliente</th><th>Operadoras e contratos ativos</th><th class="num">Meta anual</th><th class="num">Apresentados</th><th class="num">Material enviado</th><th>Próximo comitê</th><th>Próxima renovação</th><th>Atenção</th></tr></thead><tbody>
    ${linhas.map(x => `<tr class="click" data-a="cm-cart" data-id="${x.c.id}"><td><b>${esc(x.c.nome)}</b> ${badgeCurva(curvaCli(x.c))}${x.inat ? '<div class="l2">Comitês inativos</div>' : ''}</td>
      <td>${x.nOps} operadora${x.nOps === 1 ? '' : 's'} · ${x.nK} contrato${x.nK === 1 ? '' : 's'}<div class="l2">${esc(resumoProdutos(contratosCli(x.c.id).filter(kAtivo)))}</div><div class="l2">${esc([...new Set(contratosCli(x.c.id).filter(kAtivo).map(k => oper(k.operadoraId)?.nome))].join(', ') || '—')}</div></td>
      <td class="num">${x.meta ?? (ano < REGRA_COMITE.inicio ? '<span class="muted">sem regra</span>' : '—')}${x.meta && x.L.length !== x.meta ? `<div class="l2">${x.L.length} previsto(s)</div>` : ''}</td><td class="num">${x.ap}</td><td class="num">${x.em}</td>
      <td>${x.prox ? `<a href="#comite-${x.prox.id}">${quandoCom(x.prox)}</a><div class="l2">${badgeCom(x.prox)} · preparação ${CHECK_COM.filter(([k]) => x.prox.checklist[k]?.ok).length}/4</div>` : '<span class="muted">Nenhum em aberto</span>'}</td>
      <td>${x.prRen ? `${fmtData(x.prRen.d)}<div class="l2">${esc(nomeContrato(x.prRen.k))}</div>` : '<span class="muted">—</span>'}</td>
      <td>${[x.aten.length ? `<span class="badge st-pendente" title="${esc(x.aten.map(r => nomeContrato(r.k) + ' · ' + fmtData(r.r)).join('; '))}">${x.aten.length} renovação(ões) a revisar</span>` : '', x.imp ? `<span class="badge st-cancelada">${x.imp} impedido(s) · operadora</span>` : '', x.mast ? `<span class="badge st-cancelada">${x.mast} não realizado(s) · Mast</span>` : '', x.meta && x.L.length < x.meta ? `<span class="badge st-pendente">planejados abaixo da meta</span>` : ''].filter(Boolean).join(' ') || '<span class="muted">—</span>'}</td></tr>`).join('') || '<tr><td colspan="8" class="muted">Nenhum cliente com Comitês neste ano.</td></tr>'}</tbody></table></div></div>
    <p class="rule-note" style="margin-top:10px">Cada cliente aparece uma vez, mesmo com várias operadoras: um comitê que contempla vários contratos conta como um comitê. Clique em um cliente para ver os comitês, contratos e renovações.</p>`;
}
/* Linha da proposta anual: inclui as renovações de todos os contratos ativos. */
function linhaProposta(l, ano) {
  const c = cli(l.clienteId), i0 = ui.comProp.linhas.indexOf(l), ks = contratosCli(c.id).filter(kAtivo);
  const cab = `<div class="prop-h"><b>${esc(c.nome)}</b> ${badgeCurva(l.curva)} <span class="muted small">· ${new Set(ks.map(k => k.operadoraId)).size} operadora(s), ${ks.length} contrato(s): ${esc([...new Set(ks.map(k => oper(k.operadoraId)?.nome))].join(', ') || '—')}</span>${l.existentes ? ` <span class="tag">${l.existentes} já gravado(s) em ${ano}</span>` : ''}</div>`;
  if (l.revisar) return `<div class="prop">${cab}<div class="alert alert-warn" style="margin-top:6px">Revisão necessária: ${esc(l.revisar)} Nenhum comitê foi proposto.</div></div>`;
  const R = ks.filter(kSaude).map(k => ({ k, r: renovacaoEm(k, ano) })).filter(x => x.r).sort((a, b) => a.r.localeCompare(b.r));
  const sel = l.itens.filter(i => i.sel || i.existe).map(i => i.mes);
  const cobre = r => sel.some(m => m >= addMesYM(ym(r), -JANELA_RENOV.de) && m <= addMesYM(ym(r), -JANELA_RENOV.ate));
  return `<div class="prop">${cab}<p class="hint" style="margin:4px 0 8px">Contrato de referência: <b>${esc(nomeContrato(contr(l.contratoRefId)))}</b> · renovação ${fmtData(l.renovacao)} · âncora ${fmtMesLongo(l.ancora).toLowerCase()} · meta ${l.regra.n}/ano a cada ${l.regra.intervalo} meses${l.parcial ? ' · <b>inclusão/inativação no ano: validar</b>' : ''}</p>
    <div class="prop-itens">${l.itens.map((it, j) => `<label class="prop-it ${it.sel ? 'on' : ''} ${it.existe ? 'dis' : ''}"><input type="checkbox" data-pi="${i0}:${j}" ${it.sel ? 'checked' : ''} ${it.existe ? 'disabled' : ''}>
      <select class="inp inp-sm" data-pm="${i0}:${j}" aria-label="Mês do comitê ${j + 1}" ${it.existe ? 'disabled' : ''}>${opts(Array.from({ length: 12 }, (_, m) => [`${ano}-${pad(m + 1, 2)}`, fmtMesLongo(`${ano}-${pad(m + 1, 2)}`)]), it.mes, null)}</select>
      ${it.avisos.length ? `<span class="small" style="color:var(--warn)">${it.avisos.map(esc).join(' · ')}</span>` : ''}</label>`).join('')}</div>
    ${R.length > 1 ? `<div class="prop-ren"><span class="small muted">Renovações de Saúde em ${ano} (janela de ${JANELA_RENOV.ate} a ${JANELA_RENOV.de} meses antes):</span> ${R.map(x => `<span class="${x.k.id === l.contratoRefId || cobre(x.r) ? 'pr-ok' : 'pr-at'}">${esc(oper(x.k.operadoraId)?.nome)} ${esc(x.k.numero || '')} · ${fmtData(x.r)}${x.k.id === l.contratoRefId ? ' (referência)' : cobre(x.r) ? ' · coberta' : ' · revisar'}</span>`).join('')}</div>` : ''}</div>`;
}
/* Ajustes do planejamento de Comitês ficam também no histórico do cliente. */
function modalNovoComite() {
  modalForm('Novo comitê', fld('nc_cli', 'Cliente', `<select class="inp" id="nc_cli">${opts(cliOpts(c => cliAtivo(c)), ui.com?.clienteId || '')}</select>`, { req: 1, cls: 'c6' }) + fld('nc_mes', 'Mês de referência', `<input class="inp" type="month" id="nc_mes">`, { req: 1, cls: 'c6' }) +
    '<div class="fld full" id="nc_ks"></div>' +
    fld('nc_just', 'Motivo da inclusão fora da proposta', `<input class="inp" id="nc_just" maxlength="200">`, { req: 1, cls: 'full', hint: 'Fica no histórico do comitê e do cliente. A meta anual não é alterada.' }), () => {
    const c = mv('nc_cli'), m = mv('nc_mes'), e = {};
    if (!c) e.nc_cli = 'Selecione o cliente.'; if (!m) e.nc_mes = 'Informe o mês.'; if (mv('nc_just').length < 5) e.nc_just = 'Informe o motivo.';
    if (c && m && DB.comites.some(x => x.clienteId === c && x.mesRef === m && !x.retirado)) e.nc_mes = 'Já existe comitê deste cliente neste mês.';
    const ks = $$('[data-nck]:checked').map(x => x.dataset.nck); if (c && $$('[data-nck]').length && !ks.length) e.nc_cli = 'Selecione ao menos um contrato contemplado.';
    if (mostrarErros(e, $('#modalRoot'))) return false;
    /* v8: além da meta anual do cliente, o comitê só é criado após aprovação do ADM Master (verificado também no servidor). */
    const anoN = +m.slice(0, 4), metaV8 = metaComitesCli(cli(c), anoN);
    if (metaV8 === 0 && somenteOdonto(c)) { mostrarErros({ nc_cli: 'Cliente somente com Odonto: não há meta de comitês. Odonto aparece apenas com a sinistralidade, dentro do comitê de Saúde.' }, $('#modalRoot')); return false; }
    if (metaV8 != null && metaV8 > 0 && comitesNaMeta(c, anoN) >= metaV8) { const sol = solicitarComiteAdicional({ clienteId: c, mesRef: m, contratoIds: ks, motivo: mv('nc_just') }); toast(`A meta anual deste cliente (${metaV8}) já está coberta. Solicitação ${sol.id} enviada para aprovação do ADM Master; o comitê será criado quando for aprovado.`, 'warn'); return true; }
    const cm = novoComiteBase({ clienteId: c, mesRef: m, origem: 'manual' }); if ($$('[data-nck]').length) cm.contratoIds = ks;
    const meta = DB.comites.find(x => x.clienteId === c && x.ano === cm.ano && x.metaAnual)?.metaAnual; if (meta) { cm.metaAnual = meta; }
    histCom(cm, 'Cadastro', 'Incluído manualmente: ' + mv('nc_just')); DB.comites.push(cm);
    histCli(cli(c), 'Planejamento de Comitês', `${cm.id} incluído em ${fmtMes(m)} fora da proposta: ${mv('nc_just')}.${meta ? ` Meta anual mantida em ${meta}.` : ''}`);
    setTimeout(() => ir('comite-' + cm.id)); toast('Comitê incluído.'); return true;
  });
  const pinta = () => { const c = mv('nc_cli'), ks = c ? contratosCli(c).filter(kAtivo) : []; $('#nc_ks').innerHTML = ks.length ? `<span class="lbl">Operadoras/contratos contemplados</span><div class="radios">${ks.map(k => `<label class="check"><input type="checkbox" data-nck="${k.id}" checked> ${esc(nomeContrato(k))}</label>`).join('')}</div>` : ''; };
  pinta(); $('#nc_cli').addEventListener('change', pinta);
}
Object.assign(acoesClique, {
  'rn-rev': el => modalRevRenov(el.dataset.k, el.dataset.r),
  'md-novo': () => modalModalidade(null), 'md-editar': el => modalModalidade(modalidadesContr().find(m => m.id === el.dataset.id)),
  'ct-hist': el => { const k = contr(el.dataset.id); abrirModal({ titulo: `Histórico · ${esc(nomeContrato(k))}`, corpo: `<ul class="hist">${(k.hist || []).slice().reverse().map(x => `<li>${esc(x.texto)}<div class="l2">${fmtDataHora(x.em)} · ${esc(x.por)}</div></li>`).join('') || '<li class="muted">Sem alterações.</li>'}</ul>`, rodape: '<button class="btn" data-a="modal-fechar">Fechar</button>' }); },
  'ct-ref': el => { const k = contr(el.dataset.id), c = cli(k.clienteId), ant = c.contratoRefId; modalMotivo('Alterar contrato de referência', `De ${nomeContrato(contr(ant))} para ${nomeContrato(k)}. Motivo`, 'Alterar', m => {
    histCli(c, 'Contrato de referência', `${nomeContrato(contr(ant))} → ${nomeContrato(k)}. Motivo: ${m}. Comitês já gravados mantêm a referência usada.`); c.contratoRefHist = [...(c.contratoRefHist || []), { de: ant, para: k.id, motivo: m, em: new Date().toISOString(), por: usr().nome }]; c.contratoRefId = k.id; salvar(); fecharModal(); render(); toast('Contrato de referência atualizado.'); }); },
});

/* ===================== v7.2 · Produtos Saúde e Odonto ===================== */
/* ---- src/25_sin_lista.js ---- */
/* ===================== v7.1 · Sinistralidade: situação principal e próxima providência ===================== */
/* As regras de prazo, marcos, antecipação, canais, Sinistro Linear e sequências continuam em 13_sin.js; aqui muda só a apresentação. */
const ETAPA_SIN = { aguardando: ['Aguardando bases', 'st-precificacao'], incompletas: ['Bases incompletas', 'st-pendente'], preparacao: ['Em preparação', 'st-agendada'], disponibilizado: ['Disponibilizado', 'st-realizada'] };
function etapaSin(o, s) {
  s = s || estadoSin(o);
  if (s.e) return { k: 'disponibilizado', sub: `${fmtData(s.e.data)} · ${CANAIS_SIN[s.e.canal]}${s.antecipado ? ' · antecipado' : ''}` };
  if (!s.amil && o.bases === 'aguardando') return { k: 'aguardando', sub: 'Nenhuma base recebida' };
  if (!s.amil && o.bases === 'parciais') return { k: 'incompletas', sub: 'Prazo ainda não iniciado' };
  const dados = !!o.competencia && o.sinistralidade != null;
  return { k: 'preparacao', sub: s.amil ? `Amil: não depende das bases${dados ? ' · dados registrados' : ''}` : `Bases completas em ${fmtData(o.dataBasesCompletas).slice(0, 5)}${dados ? ' · dados registrados' : ' · dados ainda não registrados'}` };
}
function seqSemAcion() { const m = {}; sequenciasPendentes().filter(x => !x.acionamento).forEach(x => { m[x.obrig[x.obrig.length - 1].id] = x; }); return m; }
function alertasSin(o, s, seq) {
  s = s || estadoSin(o); const A = [];
  if (s.k === 'vencida') A.push(['Vencido', 'st-cancelada-err']);
  if (s.k === 'atrasada') A.push(['Entregue com atraso', 'st-pendente']);
  if (s.k === 'sem_base') A.push(['Falta data das bases', 'st-pendente']);
  if (s.faltaJust) A.push(['Justificativa pendente', 'st-pendente']);
  if (s.linearFalta) A.push(['Sinistro Linear pendente', 'st-pendente']);
  if (s.beFalta) A.push(['Break-even não cadastrado', 'st-pendente']);
  if (seq && seq[o.id]) A.push(['3 referências pendentes', 'st-cancelada-err']);
  return A;
}
/* Próximas providências em ordem de prioridade. Cada uma abre o registro no ponto certo. */
function providenciasSin(o, s, seq) {
  s = s || estadoSin(o); const P = [], g = pode('sin_gerenciar'), j = pode('sin_justificar');
  if (!s.e && !s.amil && o.bases !== 'completas') P.push({ k: 'bases', t: o.bases === 'parciais' ? 'Registrar as bases que faltam' : 'Registrar recebimento das bases', perm: g });
  if (s.k === 'sem_base') P.push({ k: 'bases', t: 'Informar data do recebimento das bases', perm: g });
  if (!s.e && (s.amil || o.bases === 'completas')) P.push({ k: 'envio', t: 'Registrar disponibilização', perm: g });
  if (s.faltaJust) P.push({ k: 'just', t: 'Informar justificativa', perm: j });
  if (s.e && s.linearExig && o.linear?.enviado == null) P.push({ k: 'linear', t: 'Registrar envio do Sinistro Linear', perm: g });
  if (s.e && (!o.competencia || o.sinistralidade == null || s.beFalta)) P.push({ k: 'dados', t: 'Completar informações recebidas', perm: g });
  if (seq && seq[o.id]) P.push({ k: 'acion', t: 'Registrar acionamento do Relacionamento', perm: j });
  return P;
}
function sinPadrao() { const M = hojeSP().slice(0, 7); return { tab: 'obrig', modo: 'lista', mesDe: addMesYM(M, -2), mesAte: addMesYM(M, 1), clienteId: '', operadoraId: '', est: '', q: '' }; }
const FILTRO_SIN = [['Situação atual', Object.entries(ETAPA_SIN).map(([k, v]) => ['et:' + k, v[0]])], ['Alertas', [['vencida', 'Vencido'], ['atrasada', 'Entregue com atraso'], ['faltaJust', 'Justificativa pendente'], ['linear', 'Sinistro Linear pendente'], ['comProv', 'Com providência pendente'], ['antecipado', 'Envio antecipado']]]];
function filtraSin(x, est, seq) {
  if (!est) return true; if (est.startsWith('et:')) return etapaSin(x.o, x.s).k === est.slice(3);
  if (est === 'faltaJust') return x.s.faltaJust; if (est === 'linear') return x.s.linearFalta; if (est === 'antecipado') return x.s.antecipado;
  if (est === 'comProv') return providenciasSin(x.o, x.s, seq).length > 0; return x.s.k === est;
}
function telaObrig() {
  const f = ui.sin, k = calcSin(f), q = norm(f.q), seq = seqSemAcion(), modo = ['lista', 'cards'].includes(f.modo) ? f.modo : 'lista';
  const ordemEt = { aguardando: 1, incompletas: 1, preparacao: 1, disponibilizado: 2 };
  const L = k.S.filter(x => filtraSin(x, f.est, seq) && (!q || norm(cli(x.o.clienteId)?.nome + ' ' + x.o.id).includes(q)))
    .map(x => ({ ...x, et: etapaSin(x.o, x.s), al: alertasSin(x.o, x.s, seq), pv: providenciasSin(x.o, x.s, seq) }))
    .sort((a, b) => (!!b.pv.length - !!a.pv.length) || ((b.s.k === 'vencida') - (a.s.k === 'vencida')) || (ordemEt[a.et.k] - ordemEt[b.et.k]) || a.o.refMes.localeCompare(b.o.refMes) || cli(a.o.clienteId).nome.localeCompare(cli(b.o.clienteId).nome));
  const n = et => k.S.filter(x => etapaSin(x.o, x.s).k === et).length;
  const prazo = x => x.s.e ? (x.s.p.data ? `<span class="muted">${fmtData(x.s.p.data)}</span>` : '<span class="muted">—</span>') : x.s.p.data ? `<b>${fmtData(x.s.p.data)}</b>${x.s.amil ? '<div class="l2">Amil · dia 10</div>' : '<div class="l2">7 dias úteis</div>'}` : '<span class="muted">Aguarda bases completas</span>';
  return `<section class="fbar">
      <div class="fld f-date"><label for="snf_de">Referência de</label><input type="month" class="inp" id="snf_de" data-sn="mesDe" value="${f.mesDe}"></div>
      <div class="fld f-date"><label for="snf_ate">até</label><input type="month" class="inp" id="snf_ate" data-sn="mesAte" value="${f.mesAte}"></div>
      <div class="fld" style="width:220px"><label for="snf_cli">Cliente</label><select class="inp" id="snf_cli" data-sn="clienteId">${opts(cliOpts(c => c.modulos?.sinistro || DB.sinObrig.some(o => o.clienteId === c.id)), f.clienteId, 'Todos')}</select></div>
      <div class="fld" style="width:150px"><label for="snf_prod">Produto</label><select class="inp" id="snf_prod" data-sn="produto">${opts([['saude', 'Saúde'], ['odonto', 'Odonto'], ['sem', 'Produto a classificar']], f.produto || '', 'Todos')}</select></div>
      <div class="fld" style="width:170px"><label for="snf_op">Operadora</label><select class="inp" id="snf_op" data-sn="operadoraId">${opts(DB.operadoras.map(o => [o.id, o.nome]), f.operadoraId, 'Todas')}</select></div>
      <div class="fld" style="width:230px"><label for="snf_est">Situação ou alerta</label><select class="inp" id="snf_est" data-sn="est"><option value="">Todas</option>${FILTRO_SIN.map(([g, Lg]) => `<optgroup label="${g}">${Lg.map(([v, t]) => `<option value="${v}" ${f.est === v ? 'selected' : ''}>${t}</option>`).join('')}</optgroup>`).join('')}</select></div>
      <div class="fld" style="flex:1;min-width:150px"><label for="snf_q">Buscar</label><input type="search" class="inp" id="snf_q" data-sn="q" value="${esc(f.q)}" placeholder="Cliente ou número"></div>
      <div class="seg" role="group" aria-label="Visualização"><button data-a="sn-modo" data-v="lista" class="${modo === 'lista' ? 'on' : ''}">Lista</button><button data-a="sn-modo" data-v="cards" class="${modo === 'cards' ? 'on' : ''}">Por cliente</button></div>
      <button class="btn btn-g" data-a="sn-limpar">Limpar</button></section>
    ${modo === 'cards' ? telaCardsSin() : `
    <div class="sn-etapas">${Object.entries(ETAPA_SIN).map(([e, [t, c]]) => `<button class="sn-et ${f.est === 'et:' + e ? 'on' : ''}" data-a="sn-fet" data-v="et:${e}"><span class="badge ${c}">${t}</span><b>${n(e)}</b></button>`).join('')}
      <button class="sn-et alert ${f.est === 'vencida' ? 'on' : ''}" data-a="sn-fet" data-v="vencida"><span class="badge st-cancelada-err">Vencido</span><b>${k.vencidas.length}</b></button>
      <button class="sn-et alert ${f.est === 'comProv' ? 'on' : ''}" data-a="sn-fet" data-v="comProv"><span class="badge st-pendente">Com providência</span><b>${k.S.filter(x => providenciasSin(x.o, x.s, seq).length).length}</b></button>
      <div class="sn-et ind"><span class="muted small">Indicador de prazo</span><b>${k.pct == null ? '—' : fmtPctV(k.pct)}</b><span class="muted small">${k.medidos.length ? `${k.noPrazo.length} de ${k.medidos.length} medidas` : SEM_BASE}</span></div></div>
    <div class="panel" style="margin-top:12px">${L.length ? `<div class="tbl-wrap"><table class="tbl tbl-sn"><thead><tr><th>Cliente</th><th>Produto · operadora / contrato</th><th>Referência da entrega</th><th>Competência dos dados</th><th>Situação atual</th><th>Prazo</th><th>Próxima providência</th><th class="act"><span class="sr">Acesso</span></th></tr></thead><tbody>
      ${L.map(x => { const [t, c] = ETAPA_SIN[x.et.k], p = x.pv[0]; return `<tr><td><b>${esc(cli(x.o.clienteId)?.nome)}</b></td><td>${badgeProd(contr(x.o.contratoId))} ${esc(oper(contr(x.o.contratoId)?.operadoraId)?.nome || '')}<div class="l2">${esc(contr(x.o.contratoId)?.numero || '')}</div></td><td class="nowrap"><b>${fmtMes(x.o.refMes)}</b><div class="l2">${x.o.id}</div></td><td class="nowrap">${x.o.competencia ? fmtMes(x.o.competencia) : '<span class="muted">—</span>'}</td>
        <td><span class="badge ${c}">${t}</span><div class="l2">${esc(x.et.sub)}</div>${x.al.length ? `<div class="sn-al">${x.al.map(([a, ac]) => `<span class="badge ${ac} nodot">${a}</span>`).join('')}</div>` : ''}</td><td class="nowrap">${prazo(x)}</td>
        <td>${p ? `<b class="sn-pv">${p.t}</b>${x.pv.length > 1 ? ` <span class="tag" title="${esc(x.pv.slice(1).map(z => z.t).join('; '))}">+${x.pv.length - 1} pendência${x.pv.length > 2 ? 's' : ''}</span>` : ''}` : '<span class="muted">Nenhuma — finalizada</span>'}</td>
        <td class="act"><div class="sn-ac">${p && p.perm ? `<button class="btn btn-sm btn-p" data-a="sn-prov" data-id="${x.o.id}" data-k="${p.k}">${{ bases: 'Registrar bases', envio: 'Registrar envio', just: 'Justificar', linear: 'Registrar Linear', dados: 'Completar', acion: 'Acionar' }[p.k]}</button>` : ''}<a class="btn btn-sm btn-g" href="#sin-${x.o.id}">Abrir</a></div></td></tr>`; }).join('')}</tbody></table></div>` : '<div class="empty"><b>Nenhuma obrigação para estes filtros.</b></div>'}</div>
    <p class="rule-note">Situação atual = etapa principal da entrega. Vencido, justificativa e Sinistro Linear aparecem como alertas, sem substituir a etapa. A próxima providência mostra a ação mais prioritária; as demais ficam no registro. Competência dos dados, mês de referência da entrega e data real do envio são informações distintas; envios antecipados contam no mês de referência.</p>`}`;
}
/* ----- Detalhe progressivo ----- */
PAGINAS.sinobrig = r => {
  const o = sinO(r.id); if (!o) return semAcesso('Obrigação não encontrada.');
  const s = estadoSin(o), g = pode('sin_gerenciar'), j = pode('sin_justificar'), k = contr(o.contratoId), seq = seqSemAcion();
  const et = etapaSin(o, s), al = alertasSin(o, s, seq), pv = providenciasSin(o, s, seq), [et_t, et_c] = ETAPA_SIN[et.k], E = etapasSin(o);
  const kv = (t, v) => `<div><dt>${t}</dt><dd>${v || '<span class="muted">—</span>'}</dd></div>`;
  const btn = (kk, t, prim) => `<button class="btn btn-sm ${prim ? 'btn-p' : ''}" data-a="sn-prov" data-id="${o.id}" data-k="${kk}">${t}</button>`;
  const sec = (n, t, aberto, corpo, acoes = '') => `<details class="sn-sec" ${aberto ? 'open' : ''}><summary><span class="sn-n">${n}</span><b>${t}</b>${acoes ? `<span class="sn-sec-a">${acoes}</span>` : ''}</summary><div class="sn-sec-b">${corpo}</div></details>`;
  const abre = pv[0]?.k;
  const comp = [];
  if (s.linearExig || s.beFalta) comp.push(s.beFalta ? '<div class="alert alert-warn">Break-even não cadastrado para este contrato: revisar antes de avaliar o Sinistro Linear. Nenhum valor universal é presumido.</div>'
    : `<p><b>Sinistro Linear</b> — sinistralidade ${fmtPctV(o.sinistralidade)} acima do break-even ${fmtPctV(o.breakEven)}. Enviado junto? ${o.linear?.enviado === true ? `Sim, em ${fmtData(o.linear.data)}` : o.linear?.enviado === false ? '<span class="badge st-pendente">Não enviado</span>' : '<span class="badge st-pendente">Não informado</span>'} ${g ? '<button class="linkbtn" data-a="sn-linear">Registrar</button>' : ''}</p><p class="hint">Material complementar: não conta como segunda entrega.</p>`);
  if (s.justObrig) comp.push(`<p><b>Justificativa</b> — obrigatória: ${s.motivos.map(esc).join('; ')}. ${j ? `<button class="linkbtn" data-a="sn-just">${o.justificativa ? 'Alterar' : 'Registrar'}</button>` : ''}</p>${o.justificativa ? `<div class="alert alert-info" style="margin-top:6px"><b>${JUST_SIN[o.justificativa.motivo]}</b>: ${esc(o.justificativa.detalhe)}<div class="l2">${esc(o.justificativa.por)} · ${fmtDataHora(o.justificativa.em)}</div></div><p class="hint">A justificativa não transforma atraso em cumprimento.</p>` : '<span class="badge st-pendente">Justificativa pendente</span>'}${o.justHist.length > 1 ? `<details style="margin-top:6px"><summary>Versões anteriores (${o.justHist.length - 1})</summary><ul class="hist">${o.justHist.slice(0, -1).reverse().map(x => `<li>${JUST_SIN[x.motivo]}: ${esc(x.detalhe)}<div class="l2">${esc(x.por)} · ${fmtDataHora(x.em)}</div></li>`).join('')}</ul></details>` : ''}`);
  const sq = sequenciasPendentes().find(x => x.obrig.some(z => z.id === o.id));
  if (sq) comp.push(`<p><b>Três referências consecutivas pendentes</b> (${sq.refs.map(fmtMes).join(', ')}). ${sq.acionamento ? `Acionamento do Relacionamento: ${ACION_SIT[sq.acionamento.situacao]} · ${fmtData(sq.acionamento.data)} · ${esc(sq.acionamento.profissional)} — ${esc(sq.acionamento.acao)}` : '<span class="badge st-cancelada-err">Acionamento obrigatório não registrado</span>'} ${j ? `<button class="linkbtn" data-a="sn-acion" data-k="${sq.contratoId}" data-refs="${sq.refs.join(',')}" data-id="${sq.acionamento?.id || ''}">${sq.acionamento ? 'Atualizar acionamento' : 'Registrar acionamento'}</button>` : ''}</p>`);
  return `<div class="crumb"><a class="btn btn-g btn-sm" href="#sinistralidade">${IC.voltar}Voltar para Sinistralidade</a></div>
  <div class="ah-head"><div><h1 class="pg-t">${o.id} · ${esc(cli(o.clienteId)?.nome)}</h1><p class="ah-sub">${badgeProd(k)} Referência da entrega ${fmtMesLongo(o.refMes)} · ${esc(nomeContrato(k))}${o.competencia ? ' · competência ' + fmtMes(o.competencia) : ''}${tagDemo(o)}</p></div>
    <div class="actions">${g ? '<button class="btn btn-g btn-sm" data-a="sn-editar" title="Todos os campos em um formulário">Editar todos os dados</button>' : ''}</div></div>
  <div class="panel sn-topo2"><div><span class="muted small">Situação atual</span><div><span class="badge ${et_c}">${et_t}</span> ${al.map(([a, c]) => `<span class="badge ${c} nodot">${a}</span>`).join(' ')}</div><div class="small muted" style="margin-top:4px">${esc(et.sub)}</div></div>
    <div><span class="muted small">Prazo</span><div><b>${s.p.data ? fmtData(s.p.data) : 'Não iniciado'}</b></div><div class="small muted">${esc(s.p.regra)}</div></div>
    <div class="sn-pvs"><span class="muted small">Próxima providência</span>${pv.length ? `<div><b>${pv[0].t}</b></div>${pv[0].perm ? btn(pv[0].k, 'Fazer agora', true) : '<div class="small muted">Sem permissão para esta providência.</div>'}${pv.length > 1 ? `<div class="small muted" style="margin-top:6px">Também pendente: ${pv.slice(1).map(z => z.t).join('; ')}</div>` : ''}` : `<div><b>Nada pendente</b></div><div class="small muted">${E.final ? 'Finalizada e arquivada no histórico do cliente; continua nos indicadores.' : ''}</div>`}</div></div>
  <div class="panel sn-secs">
  ${sec(1, 'Recebimento das bases', abre === 'bases', blocoBasesSin(o, s), (g ? btn('bases', 'Atualizar bases') : '') + (ehAdm() ? ' <button class="btn btn-sm btn-g" data-a="sn-regra">Corrigir regra</button>' : ''))}
  ${sec(2, 'Preparação e disponibilização', abre === 'envio' || abre === 'dados' || (!abre && !E.final), `<dl class="kv">${kv('Competência dos dados', o.competencia ? fmtMesLongo(o.competencia) : '')}${kv('Mês de referência da entrega', fmtMesLongo(o.refMes))}${o.sinistralidade != null || s.e ? kv('Sinistralidade acumulada', o.sinistralidade != null ? fmtPctV(o.sinistralidade) + (o.acumDe ? `<div class="l2">${fmtMes(o.acumDe)} a ${fmtMes(o.acumAte || o.acumDe)}</div>` : '') : '') : ''}
      ${kv('Break-even usado', o.breakEven != null ? fmtPctV(o.breakEven) + (k && k.breakEven !== o.breakEven ? `<div class="l2">cadastro atual: ${k.breakEven != null ? fmtPctV(k.breakEven) : '—'} (valor da obrigação preservado)</div>` : '') : '<span class="badge st-pendente">Não cadastrado</span>')}${s.amil ? kv('Prazo', `${fmtData(s.p.data)}<div class="l2">${esc(s.p.regra)}</div>`) : ''}${kv('Primeira disponibilização', s.e ? `${fmtData(s.e.data)} · ${CANAIS_SIN[s.e.canal]}${s.antecipado ? ' · <b>antecipada (conta na referência)</b>' : ''}` : 'Não registrada')}</dl>
      ${o.envios.length > 1 ? `<ul class="hist" style="margin-top:8px">${o.envios.slice().sort((a, b) => a.data.localeCompare(b.data)).map(e => `<li>${CANAIS_SIN[e.canal]} — ${fmtData(e.data)}${s.e && e === s.e ? ' <span class="tag">primeira válida (usada no indicador)</span>' : ' <span class="tag">preservada no histórico</span>'}<div class="l2">${esc(e.por)} · ${fmtDataHora(e.em)}</div></li>`).join('')}</ul>` : ''}
      ${s.passouMarco && !s.atrasoInterno && s.p.data && !s.amil ? '<p class="hint" style="margin-top:8px">Passar do dia 15 exige justificativa, mas não é atraso interno enquanto os 7 dias úteis estiverem em curso ou tiverem sido cumpridos.</p>' : ''}`,
    g ? `${btn('dados', 'Dados do relatório')}${btn('envio', s.e ? 'Nova disponibilização' : 'Registrar disponibilização', !s.e)}` : '')}
  ${sec(3, 'Complementos e justificativas', ['just', 'linear', 'acion'].includes(abre), comp.length ? comp.join('<hr class="sn-hr">') : '<p class="muted">Nada exigido para esta obrigação: sem justificativa obrigatória e sem Sinistro Linear aplicável.</p>')}
  ${sec(4, 'Histórico', false, `${o.obs ? `<p><b>Observações:</b> ${esc(o.obs)}</p>` : ''}<ul class="hist">${o.hist.slice().reverse().map(h => `<li><b>${esc(h.tipo)}</b> — ${esc(h.texto)}<div class="l2">${fmtDataHora(h.em)} · ${esc(h.por)}</div></li>`).join('')}</ul>`)}</div>`;
};
/* modalBasesSin: substituído pelo registro por item em 28_regras_v8.js */
function modalDadosSin(o) {
  modalForm(`Dados do relatório · ${o.id}`, fld('sn_comp', 'Competência dos dados', `<input type="month" class="inp" id="sn_comp" value="${o.competencia}">`, { cls: 'c6' }) +
    fld('sn_sin', 'Sinistralidade acumulada (%)', `<input class="inp num" id="sn_sin" inputmode="decimal" value="${o.sinistralidade != null ? String(o.sinistralidade).replace('.', ',') : ''}">`, { cls: 'c6' }) +
    fld('sn_de', 'Acumulado de', `<input type="month" class="inp" id="sn_de" value="${o.acumDe}">`, { cls: 'c6' }) + fld('sn_ate', 'até', `<input type="month" class="inp" id="sn_ate" value="${o.acumAte}">`, { cls: 'c6' }) +
    fld('sn_be', 'Break-even usado (%)', `<input class="inp num" id="sn_be" inputmode="decimal" value="${o.breakEven != null ? String(o.breakEven).replace('.', ',') : ''}">`, { cls: 'c6', hint: 'Copiado do contrato na criação; alterações ficam no histórico.' }) +
    fld('sn_obs', 'Observações', `<textarea class="inp" id="sn_obs" maxlength="500">${esc(o.obs)}</textarea>`, { cls: 'full' }), () => {
    const e = {}, d = { competencia: mv('sn_comp'), acumDe: mv('sn_de'), acumAte: mv('sn_ate'), obs: mv('sn_obs') }, sv = mv('sn_sin'), bv = mv('sn_be');
    d.sinistralidade = sv ? parseValor(sv) : null; d.breakEven = bv ? parseValor(bv) : null;
    if (sv && (isNaN(d.sinistralidade) || d.sinistralidade < 0 || d.sinistralidade > 1000)) e.sn_sin = 'Percentual inválido.'; if (bv && (isNaN(d.breakEven) || d.breakEven <= 0 || d.breakEven > 200)) e.sn_be = 'Percentual inválido.';
    if (d.acumDe && d.acumAte && d.acumAte < d.acumDe) e.sn_ate = 'Final anterior ao início.';
    const dupC = d.competencia && DB.sinObrig.find(x => x !== o && !x.retirada && x.contratoId === o.contratoId && x.competencia === d.competencia); if (dupC) e.sn_comp = `Esta competência já está na obrigação ${dupC.id} (referência ${fmtMes(dupC.refMes)}). Um relatório por cliente, contrato e competência.`;
    if (mostrarErros(e, $('#modalRoot'))) return false;
    const mud = Object.keys(d).filter(k => String(o[k] ?? '') !== String(d[k] ?? '')); if (mud.length) { histSin(o, 'Dados', mud.map(k => `${k}: ${o[k] ?? '—'} → ${d[k] ?? '—'}`).join('; ')); Object.assign(o, d); }
    toast('Dados atualizados.'); return true;
  });
}
function modalLinearSin(o) {
  modalForm('Sinistro Linear', `<div class="fld full"><span class="lbl">Sinistro Linear enviado junto?</span>${radiosSN('ln_env', o.linear?.enviado)}</div>${fld('ln_data', 'Data do envio', `<input type="date" class="inp" id="ln_data" value="${o.linear?.data || ''}">`, { cls: 'c6' })}`, () => {
    const v = $('input[name=ln_env]:checked')?.value; if (!v) { toast('Responda Sim ou Não.', 'warn'); return false; } if (v === 'sim' && !mv('ln_data')) { mostrarErros({ ln_data: 'Informe a data.' }, $('#modalRoot')); return false; }
    o.linear = { enviado: v === 'sim', data: v === 'sim' ? mv('ln_data') : '' }; histSin(o, 'Sinistro Linear', v === 'sim' ? `Enviado em ${fmtData(o.linear.data)}.` : 'Não enviado.'); return true; });
}
function abrirProvSin(o, k) {
  if (k === 'bases') return modalBasesSin(o); if (k === 'envio') return modalEnvioSin(o); if (k === 'just') return modalJust(o); if (k === 'linear') return modalLinearSin(o); if (k === 'dados') return modalDadosSin(o);
  if (k === 'acion') { const sq = sequenciasPendentes().find(x => x.obrig.some(z => z.id === o.id)); if (sq) return modalAcion(sq.contratoId, sq.refs.join(','), sq.acionamento?.id || ''); }
}
/* O registro de envio usa a obrigação recebida (não depende da rota), para funcionar também a partir da lista. */
function modalEnvioSin(o) { ui.snEnvioId = o.id; modalEnvio(o); }
Object.assign(acoesClique, {
  'sn-prov': el => abrirProvSin(sinO(el.dataset.id), el.dataset.k),
  'sn-fet': el => { ui.sin.est = ui.sin.est === el.dataset.v ? '' : el.dataset.v; render(); },
  'sn-linear': () => modalLinearSin(snAtual()),
});
document.addEventListener('change', ev => { const t = ev.target;
  if (t.id === 'sn_bases' && $('#snb_dt')) $('#snb_dt').hidden = t.value !== 'completas';
  if (t.id === 'ev_data' && ui.snEnvioId && !snAtual()) { const o = sinO(ui.snEnvioId); if (o && $('#evAnt')) $('#evAnt').hidden = !(t.value && t.value < o.refMes + '-01'); }
});
/* ---- src/26_aderencia.js ---- */
/* ===================== v7.1 · Aderência às entregas do cliente — uso interno ===================== */
/* Termômetro por pilar. Dois resultados distintos:
   Avanço anual = compromissos do ano cumpridos até a data de corte ÷ compromissos previstos no ano.
   Cumprimento até a data de corte = compromissos que deveriam estar concluídos até a data de corte e foram cumpridos até ela ÷ esses compromissos.
   Entregas futuras não entram no cumprimento; entregas antecipadas contam no avanço anual sem inflar o cumprimento de compromissos já vencidos.
   Não há média entre pilares nem faixas de “bom/regular/ruim”. */
const fimDoMes = m => addDias(addMesYM(m, 1) + '-01', -1);
const venceAte = (m, corte) => fimDoMes(m) <= corte;
/* ----- Planejamento anual de Ações de Saúde por cliente ----- */
const planoAcoes = (cid, ano) => (DB.planosAcoes || []).find(p => p.clienteId === cid && p.ano === +ano) || null;
const planoValido = (cid, ano) => { const p = planoAcoes(cid, ano); return p && p.situacao === 'validado' ? p : null; };
const totalPlano = p => p ? Object.values(p.meses).reduce((s, v) => s + (+v || 0), 0) : 0;
function modalPlanoAcoes(cid, ano) {
  const p = planoAcoes(cid, ano), adm = ehAdm(), c = cli(cid);
  const M = Array.from({ length: 12 }, (_, i) => pad(i + 1, 2));
  modalForm(`Planejamento de Ações de Saúde ${ano} · ${esc(c.nome)}`, `<p class="full hint">Quantidade de ações previstas por mês, conforme o planejamento combinado com o cliente. O termômetro usa somente planejamento <b>validado</b>. ${adm ? '' : 'Ao salvar, o planejamento fica como proposta até a validação do ADM.'}</p>
    <div class="full pa-g">${M.map(m => `<div class="fld"><label for="pa_${m}">${MESES_C[+m - 1]}</label><input class="inp num" id="pa_${m}" inputmode="numeric" value="${p?.meses[m] ?? ''}" maxlength="3"></div>`).join('')}</div>
    ${p ? fld('pa_just', 'Justificativa da alteração', `<textarea class="inp" id="pa_just" maxlength="400"></textarea>`, { req: 1, cls: 'full', hint: 'Fica no histórico do planejamento. Ações já registradas não são alteradas.' }) : ''}
    ${adm ? `<div class="full"><label class="check"><input type="checkbox" id="pa_val" ${!p || p.situacao === 'validado' ? 'checked' : ''}> Planejamento validado</label></div>` : ''}`, () => {
    const e = {}, meses = {}; M.forEach(m => { const v = mv('pa_' + m); if (v === '') return; if (!/^\d{1,3}$/.test(v)) e['pa_' + m] = 'Número inteiro.'; else if (+v > 0) meses[m] = +v; });
    if (p && mv('pa_just').length < 10) e.pa_just = 'Justifique (mínimo de 10 caracteres).';
    if (!Object.keys(meses).length) e.pa_01 = 'Informe ao menos um mês com ações previstas.';
    if (mostrarErros(e, $('#modalRoot'))) return false;
    const val = adm && $('#pa_val').checked, now = new Date().toISOString(), tot = totalPlano({ meses });
    const desc = M.filter(m => meses[m]).map(m => `${MESES_C[+m - 1]} ${meses[m]}`).join(', ');
    if (p) { const ant = totalPlano(p); p.hist.push({ em: now, por: usr().nome, texto: `Alterado de ${ant} para ${tot} ação(ões) (${desc}). ${val ? 'Validado.' : 'Aguardando validação.'} Justificativa: ${mv('pa_just')}` }); Object.assign(p, { meses, situacao: val ? 'validado' : 'proposta', validacao: val ? { em: now, por: usr().nome } : null }); }
    else DB.planosAcoes.push({ id: 'PA-' + cid + '-' + ano, clienteId: cid, ano: +ano, meses, situacao: val ? 'validado' : 'proposta', validacao: val ? { em: now, por: usr().nome } : null, hist: [{ em: now, por: usr().nome, texto: `Planejamento registrado: ${tot} ação(ões) (${desc}). ${val ? 'Validado.' : 'Aguardando validação.'}` }] });
    histCli(c, 'Planejamento de Ações', `${ano}: ${tot} ação(ões) — ${val ? 'validado' : 'proposta aguardando validação'}.`);
    toast(val ? 'Planejamento validado.' : 'Planejamento salvo como proposta.'); return true;
  });
}
/* ----- Cálculo por pilar ----- */
function aderAcoes(cid, ano, corte) {
  const p = planoValido(cid, ano), prop = !p && planoAcoes(cid, ano);
  const A = DB.acoes.filter(a => a.clienteId === cid && dataRef(a).slice(0, 4) === String(ano));
  const real = A.filter(a => a.status === 'realizada' && dataRef(a) <= corte).sort((a, b) => dataRef(a).localeCompare(dataRef(b)));
  const canc = A.filter(a => a.status === 'cancelada'), cancCli = canc.filter(a => a.cancelamento?.solicitante === 'cliente');
  const base = { pilar: 'acoes', titulo: 'Ações de Saúde', unidade: 'ações', realizadas: real.length, canc: canc.length, cancCli: cancCli.length, cancOutros: canc.length - cancCli.length, futurasAgenda: A.filter(a => a.status !== 'realizada' && a.status !== 'cancelada' && (a.data || '') > corte).length };
  if (!p) return { ...base, semMeta: true, proposta: !!prop };
  const slots = []; Object.keys(p.meses).sort().forEach(mm => { for (let i = 0; i < p.meses[mm]; i++) slots.push({ m: `${ano}-${mm}`, por: null }); });
  real.forEach(a => { const s = slots.find(x => !x.por); if (s) s.por = a; });
  const due = slots.filter(s => venceAte(s.m, corte)), fut = slots.filter(s => !venceAte(s.m, corte));
  const cumpDue = due.filter(s => s.por), atras = due.filter(s => !s.por);
  return { ...base, plano: p, total: slots.length, cumpAno: slots.filter(s => s.por).length, previstosCorte: due.length, cumpCorte: cumpDue.length, atrasadas: atras.length,
    comAtraso: cumpDue.filter(s => dataRef(s.por).slice(0, 7) > s.m).length, futuras: fut.filter(s => !s.por).length, antecipadas: fut.filter(s => s.por).length, adicionais: Math.max(0, real.length - slots.length) };
}
function dataEntregaCom(cm) { const a = cm.entregas.find(e => e.tipo === 'apresentacao'), x = a || primeiraEntrega(cm); return x ? (x.data || fimDoMes(x.mes || cm.mesRef)) : ''; }
/* v8: o painel respeita o filtro de produto da Jornada (prod: undefined = todos, 'saude', 'odonto' ou '' = a classificar). Meta por cliente; Odonto não tem meta. */
function aderComites(cid, ano, corte, prod) {
  const L = DB.comites.filter(cm => cm.clienteId === cid && cm.ano === +ano && !cm.retirado && (prod === undefined || prodsDoComite(cm).includes(prod)));
  const metaC = metaComitesCli(cli(cid), +ano), meta = prod === 'odonto' || prod === '' ? null : metaC || null;
  const ent = cm => { const d = (cm.entregas || []).map(e => e.data || fimDoMes(e.mes || cm.mesRef)).sort()[0]; return d && d <= corte ? d : ''; };
  const excl = L.filter(exclusaoOpAtiva), base = L.filter(cm => !exclusaoOpAtiva(cm));
  const due = base.filter(cm => venceAte(cm.mesRef, corte)), fut = base.filter(cm => !venceAte(cm.mesRef, corte));
  const cumpDue = due.filter(ent), ap = L.filter(cm => temApresentacao(cm) && dataApresentacao(cm) <= corte), em = L.filter(cm => ent(cm) && !(temApresentacao(cm) && dataApresentacao(cm) <= corte));
  return { pilar: 'comites', titulo: 'Comitês de Saúde', unidade: 'comitês', meta, originais: L.length, excl: excl.length, exclDue: L.filter(cm => exclusaoOpAtiva(cm) && venceAte(cm.mesRef, corte)).length, total: base.length, cumpAno: base.filter(ent).length,
    previstosCorte: due.length, cumpCorte: cumpDue.length, atrasadas: due.length - cumpDue.length, mast: due.filter(cm => falhaMastAtiva(cm)).length, opInc: due.filter(opIncompleta).length,
    noMes: cumpDue.filter(cm => ent(cm).slice(0, 7) <= cm.mesRef).length, comAtraso: cumpDue.filter(cm => ent(cm).slice(0, 7) > cm.mesRef).length,
    futuras: fut.filter(cm => !ent(cm)).length, antecipadas: fut.filter(ent).length, ap: ap.length, em: em.length, semMeta: !L.length, semRegra: +ano < REGRA_COMITE.inicio,
    falhasOp: L.filter(cm => cm.falha?.tipo === 'operadora').map(cm => ({ cm, ops: opsTxt(cm.falha.operadoraIds || []), motivo: FALHA_OP_MOTIVO[cm.falha.motivo] || '', excluido: exclusaoOpAtiva(cm) })) };
}
function aderSin(cid, ano, corte, prod) {
  const L = DB.sinObrig.filter(o => o.clienteId === cid && !o.retirada && o.refMes.slice(0, 4) === String(ano) && (prod === undefined || prodDoObrig(o) === prod));
  const R = L.map(o => {
    const amil = amilSin(o), basesOk = amil || (o.bases === 'completas' && o.dataBasesCompletas && o.dataBasesCompletas <= corte);
    const prazo = amil ? diaAmil(o.refMes) : basesOk ? addDiasUteis(o.dataBasesCompletas, 7) : '';
    const e = (o.envios || []).filter(x => x.data && CANAIS_SIN[x.canal] && x.data <= corte).sort((a, b) => a.data.localeCompare(b.data))[0] || null;
    return { o, prazo, e, aguard: !basesOk, due: !!prazo && prazo <= corte, noPrazo: !!e && !!prazo && e.data <= prazo, antec: !!e && e.data < o.refMes + '-01' };
  });
  const due = R.filter(x => x.due), cumpDue = due.filter(x => x.e);
  return { pilar: 'sin', titulo: 'Sinistralidade', unidade: 'relatórios', total: L.length, cumpAno: R.filter(x => x.e).length, previstosCorte: due.length, cumpCorte: cumpDue.length, atrasadas: due.length - cumpDue.length,
    noPrazo: cumpDue.filter(x => x.noPrazo).length, comAtraso: cumpDue.filter(x => !x.noPrazo).length, aguardando: R.filter(x => x.aguard && !x.e).length, naoElegiveis: R.filter(x => !x.due && !x.e).length,
    futuras: R.filter(x => !x.due && !x.e && !x.aguard).length, antecipadas: R.filter(x => x.antec).length, entreguesSemPrazo: R.filter(x => x.e && !x.prazo).length, semMeta: !L.length,
    porProd: [['saude', 'Saúde'], ['odonto', 'Odonto'], ['', 'a classificar']].map(([p, t]) => { const X = R.filter(x => prodDoObrig(x.o) === p); return X.length ? `${t}: ${X.filter(x => x.e).length} de ${X.length}` : ''; }).filter(Boolean).join(' · ') + ' (por contrato; sem combinar percentuais)',
    aguardOps: [...new Set(R.filter(x => x.aguard && !x.e).map(x => oper(contr(x.o.contratoId)?.operadoraId)?.nome))].filter(Boolean) };
}
function corteJor(j) { const h = hojeSP(), a = String(j.ano); if (j.corte && j.corte.slice(0, 4) === a) return j.corte; return a < h.slice(0, 4) ? a + '-12-31' : a > h.slice(0, 4) ? a + '-01-01' : h; }
/* ----- Apresentação ----- */
function barraAder(x, corte) {
  const tot = x.total || 0, pA = tot ? x.cumpAno / tot * 100 : 0, pE = tot ? x.previstosCorte / tot * 100 : 0, pC = x.previstosCorte ? x.cumpCorte / x.previstosCorte * 100 : null;
  const sit = x.semMeta ? ['Sem planejamento definido', 'st-cancelada nodot'] : x.atrasadas ? ['Há entregas vencidas', 'st-pendente'] : ['Sem entregas vencidas', 'st-realizada'];
  return `<div class="ad-bar" role="img" aria-label="${esc(x.titulo)}: ${x.cumpAno} de ${tot} cumpridos no ano; esperado até ${fmtData(corte)}: ${x.previstosCorte}">
    <div class="ad-fill" style="width:${Math.min(100, pA)}%"></div><div class="ad-mk" style="left:${Math.min(100, pE)}%" title="Esperado até ${fmtData(corte)}: ${x.previstosCorte} de ${tot}"><span>esperado até ${fmtData(corte).slice(0, 5)}</span></div></div>
    <div class="ad-num"><div><span>Avanço anual</span><b>${x.cumpAno} de ${tot}</b><small>${tot ? fmtPctV(pA) : SEM_BASE}</small></div>
      <div><span>Cumprimento até ${fmtData(corte)}</span><b>${x.cumpCorte} de ${x.previstosCorte}</b><small>${pC == null ? 'Nenhum compromisso vencido' : fmtPctV(pC)}</small></div>
      <div><span>Atrasadas</span><b class="${x.atrasadas ? 'tx-warn' : ''}">${x.atrasadas}</b><small>vencidas sem entrega</small></div>
      <div><span>Futuras</span><b>${x.futuras}</b><small>${x.antecipadas ? `${x.antecipadas} já antecipada(s)` : 'ainda não vencidas'}</small></div></div>
    <div class="ad-sit"><span class="badge ${sit[1]}">${sit[0]}</span></div>`;
}
function cartaoAder(x, corte, cid, ano) {
  if (x.pilar === 'acoes' && x.semMeta) return `<div class="ad-c"><div class="ad-h"><h3>Ações de Saúde</h3><span class="badge st-cancelada nodot">Meta não definida</span></div>
    <p class="small">${x.proposta ? 'Há planejamento registrado aguardando validação; o termômetro usa somente planejamento validado.' : 'Não há planejamento anual validado para este cliente. Nenhuma meta é presumida.'}</p>
    <div class="ad-num"><div><span>Produção realizada até ${fmtData(corte)}</span><b>${x.realizadas}</b><small>ações realizadas no ano</small></div><div><span>Cancelamentos</span><b>${x.canc}</b><small>${x.cancCli} pelo cliente · ${x.cancOutros} outros</small></div></div>
    ${pode('acoes_editar') || ehAdm() ? `<button class="btn btn-sm" data-a="pa-editar" data-c="${cid}" data-v="${ano}">${x.proposta ? 'Revisar planejamento' : 'Registrar planejamento'}</button>` : ''}</div>`;
  if (x.semMeta) return `<div class="ad-c"><div class="ad-h"><h3>${x.titulo}</h3><span class="badge st-cancelada nodot">Sem planejamento definido</span></div><p class="small muted">${x.pilar === 'comites' ? 'Nenhum comitê no cronograma deste ano.' : 'Nenhuma obrigação mensal prevista neste ano.'}</p></div>`;
  const extra = x.pilar === 'acoes' ? [`Planejamento validado: ${x.total} ações${x.plano.demo ? ' (exemplo fictício)' : ''}`, x.comAtraso ? `${x.comAtraso} entregue(s) com atraso` : '', x.adicionais ? `${x.adicionais} ação(ões) adicional(is), fora do planejamento` : 'Nenhuma ação adicional', `Cancelamentos: ${x.canc} (${x.cancCli} pelo cliente) — compromissos cancelados continuam na base`]
    : x.pilar === 'comites' ? [x.semRegra ? `Cronograma registrado: ${x.originais} comitê(s) (metas por classificação a partir de ${REGRA_COMITE.inicio})` : `Meta anual ${x.meta ?? 'não registrada'} · ${x.originais} no cronograma${x.meta && x.originais < x.meta ? ' — abaixo da meta' : ''}`, `${x.ap} apresentado(s) · ${x.em} com material enviado`, `Previstos originalmente: ${x.originais} · excluídos por falha justificada da operadora: ${x.excl}`, x.previstosCorte ? `Pontualidade: ${x.noMes} no mês previsto · ${x.comAtraso} depois do mês` : '', x.mast ? `${x.mast} não realizado(s) por falha Mast (continuam na base)` : '', x.opInc ? `${x.opInc} com justificativa da operadora incompleta (continua na base)` : '']
    : [x.porProd, `${x.noPrazo} dentro do prazo · ${x.comAtraso} entregue(s) após o prazo`, x.aguardando ? `${x.aguardando} aguardando bases da operadora${x.aguardOps.length ? ' (' + x.aguardOps.join(', ') + ')' : ''} — sem prazo iniciado, não contam como entregues` : 'Nenhuma aguardando operadora', x.antecipadas ? `${x.antecipadas} envio(s) antecipado(s), contados no mês de referência` : '', x.naoElegiveis ? `${x.naoElegiveis} ainda não elegível(is) para o cálculo de prazo (prazo não vencido ou não iniciado)` : ''];
  return `<div class="ad-c"><div class="ad-h"><h3>${x.titulo}</h3>${x.pilar === 'acoes' && (pode('acoes_editar') || ehAdm()) ? `<button class="linkbtn" data-a="pa-editar" data-c="${cid}" data-v="${ano}">Planejamento</button>` : ''}</div>${barraAder(x, corte)}
    <ul class="ad-ex">${extra.filter(Boolean).map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    ${x.pilar === 'comites' && x.falhasOp.length ? `<div class="ad-op"><b>Falhas da operadora</b> (visíveis mesmo quando excluídas do cumprimento ajustado)<ul>${x.falhasOp.map(f => `<li><a href="#comite-${f.cm.id}">${f.cm.id}</a> · ${fmtMes(f.cm.mesRef)} · ${esc(f.ops)} · ${esc(f.motivo)} ${f.excluido ? '<span class="tag">excluído do cumprimento</span>' : '<span class="tag">permanece na base</span>'}</li>`).join('')}</ul></div>` : ''}</div>`;
}
function complementaresAder(cid, ano, corte) {
  const mesDe = ano + '-01', mesAte = corte.slice(0, 7), r = [];
  const cs = pode('csat_ver') ? calcCsat({ publico: 'esp', mesDe, mesAte, clienteId: cid }) : null, cc = pode('com_ver') ? calcCsatComites({ mesDe, mesAte, clienteId: cid }) : null;
  r.push(['CSAT de Ações (espectadores)', cs ? (cs.n ? `${fmtMedia(cs.media)} · ${cs.n} nota(s) válida(s)` : 'Sem base válida') : '—']);
  r.push(['CSAT de Comitês', cc ? (cc.media != null ? `${fmtMedia(cc.media)} · ${cc.avaliados.length} comitê(s) avaliado(s)` : 'Sem base válida') : '—']);
  const ca = calcCancelCliente({ mesDe, mesAte, clienteId: cid }); r.push(['Cancelamento de ações pelo cliente', ca.base.length ? `${ca.cliente.length} de ${ca.base.length} — ${fmtPctV(razao(ca.cliente.length, ca.base.length))}` : SEM_BASE]);
  const imp = [];
  DB.comites.filter(cm => cm.clienteId === cid && cm.ano === +ano && !cm.retirado && cm.falha && !cm.falha.resolvida && !entregue(cm)).forEach(cm => imp.push(`${cm.id}: ${cm.falha.tipo === 'mast' ? 'falha Mast — ' + (FALHA_MAST_CAT[cm.falha.categoria] || '') : 'operadora ' + opsTxt(cm.falha.operadoraIds || []) + ' — ' + (FALHA_OP_MOTIVO[cm.falha.motivo] || '')}`));
  const ag = {}; DB.sinObrig.filter(o => o.clienteId === cid && !o.retirada && o.refMes.slice(0, 4) === String(ano) && estadoSin(o).k === 'aguardando').forEach(o => { const n = oper(contr(o.contratoId)?.operadoraId)?.nome || '?'; ag[n] = (ag[n] || 0) + 1; });
  Object.entries(ag).forEach(([n, q]) => imp.push(`Sinistralidade: ${q} obrigação(ões) aguardando bases de ${n}`));
  const mc = {}; DB.acoes.filter(a => a.clienteId === cid && a.status === 'cancelada' && dataRef(a).slice(0, 4) === String(ano)).forEach(a => { const m = a.cancelamento?.motivoCat || 'Motivo não classificado'; mc[m] = (mc[m] || 0) + 1; });
  Object.entries(mc).sort((a, b) => b[1] - a[1]).slice(0, 3).forEach(([m, q]) => imp.push(`Ações canceladas: ${m} (${q})`));
  const c = cli(cid), hist = [...(planoAcoes(cid, ano)?.hist || []).map(h => ({ ...h, tipo: 'Planejamento de Ações' })), ...(c.histCad || []).filter(h => /Planejamento|Contrato de referência/.test(h.tipo) && h.em.slice(0, 4) >= String(ano - 1)),
    ...DB.comites.filter(cm => cm.clienteId === cid && cm.ano === +ano).flatMap(cm => cm.hist.filter(h => /Ajuste|Retirado|Planejamento/.test(h.tipo)).map(h => ({ ...h, tipo: `${cm.id} · ${h.tipo}` })))].sort((a, b) => b.em.localeCompare(a.em));
  return `<div class="ad-comp"><div><h3>Informações complementares</h3><dl class="kv">${r.map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl><p class="hint">O CSAT fica separado do termômetro: entregar o previsto não significa, por si só, obter satisfação.</p></div>
    <div><h3>Principais impedimentos</h3>${imp.length ? `<ul class="ad-list">${imp.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '<p class="muted small">Nenhum impedimento registrado no ano.</p>'}</div>
    <div><h3>Histórico de alterações do planejamento</h3>${hist.length ? `<ul class="ad-list">${hist.slice(0, 8).map(h => `<li><b>${esc(h.tipo)}</b> — ${esc(h.texto)}<div class="l2">${fmtDataHora(h.em)} · ${esc(h.por)}</div></li>`).join('')}</ul>${hist.length > 8 ? `<p class="muted small">${hist.length - 8} registro(s) anterior(es) nos cadastros e comitês.</p>` : ''}` : '<p class="muted small">Sem alterações registradas.</p>'}</div></div>`;
}
function secaoAderencia(j) {
  if (!pode('jor_aderencia')) return '';
  const cid = j.clienteId, ano = +j.ano, corte = corteJor(j), P = [], prod = j.produto ? (j.produto === 'sem' ? '' : j.produto) : undefined;
  if (pode('acoes_acessar')) P.push(aderAcoes(cid, ano, corte)); if (pode('com_ver')) P.push(aderComites(cid, ano, corte, prod)); if (pode('sin_ver')) P.push(aderSin(cid, ano, corte, prod));
  return `<section class="panel ad" id="aderencia"><details open><summary><h2>Aderência às entregas do cliente — uso interno</h2><span class="tag tag-int">Não vai para o cliente</span></summary>
    <div class="ad-top"><p class="hint">O que estava previsto, o que foi entregue e o que ainda precisa ser tratado em ${ano}. O marcador indica o avanço esperado até a data de corte. Os pilares não são somados nem comparados entre si.${prod !== undefined ? ` <b>Filtro de produto: ${prod ? PRODUTOS[prod] : 'a classificar'}</b> (Comitês e Sinistralidade; Ações de Saúde não têm produto).` : ''} Meta de comitês por cliente: Bronze 2, Prata 3, Ouro 4 (a partir de 2027); cliente somente com Odonto não tem meta.</p>
      <div class="fld" style="width:170px"><label for="jr_corte">Data de corte</label><input type="date" class="inp" id="jr_corte" data-jr="corte" value="${corte}" min="${ano}-01-01" max="${ano}-12-31"></div></div>
    <div class="ad-g">${P.map(x => cartaoAder(x, corte, cid, ano)).join('')}</div>${complementaresAder(cid, ano, corte)}
    <details class="leg-sit"><summary>Como ler</summary><dl><div><dt>Avanço anual</dt><dd>Compromissos do ano cumpridos até a data de corte ÷ compromissos previstos no ano. Entregas antecipadas entram aqui.</dd></div><div><dt>Cumprimento até a data de corte</dt><dd>Entre os compromissos que deveriam estar concluídos até a data de corte (mês encerrado ou prazo vencido), quantos foram cumpridos. Entregas futuras não reduzem este resultado.</dd></div><div><dt>Ações</dt><dd>Usa o planejamento validado do cliente; cada ação realizada cumpre o compromisso mais antigo em aberto. Realizações além do planejado aparecem como adicionais.</dd></div><div><dt>Comitês</dt><dd>Usa o cronograma do ano. Falhas justificadas da operadora saem do cumprimento ajustado, mas continuam visíveis. Apresentação e material enviado contam como entrega; pontualidade é mostrada à parte.</dd></div><div><dt>Sinistralidade</dt><dd>Obrigações mensais pelo mês de referência. Entram no cumprimento quando o prazo já venceu; aguardando bases não conta como entrega nem como atraso.</dd></div></dl></details></details></section>`;
}
Object.assign(acoesClique, { 'pa-editar': el => modalPlanoAcoes(el.dataset.c, +el.dataset.v) });
/* ---- src/27_roadmap.js ---- */
/* ===================== v7.1 · Roadmap do cliente (documento externo) ===================== */
/* Mapa visual da jornada anual. Usa somente entregas realizadas e compromissos futuros; não mostra cancelamentos,
   falhas, justificativas, custos, pendências de processo, códigos internos nem o termômetro interno. */
const RM_IC = Object.assign({}, JOR_IC, { email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>' });
const RM_EST = { realizado: 'Realizado', enviado: 'Material do comitê enviado', apresentado: 'Comitê apresentado', disponibilizado: 'Disponibilizado', programado: 'Programado', planejado: 'Planejado' };
const RM_TIPO = { acao: ['ação de saúde', 'ações de saúde'], comite: ['comitê de saúde', 'comitês de saúde'], sin: ['relatório de sinistralidade', 'relatórios de sinistralidade'] };
const rmFeito = e => ['realizado', 'enviado', 'apresentado', 'disponibilizado'].includes(e);
function rmPadrao(j) { const h = hojeSP(), a = String(j.ano); return { mesDe: a + '-01', mesAte: a + '-12', acao: true, comite: true, sin: false, planejados: true, ver: h.slice(0, 4) === a }; }
function itensRoadmap(cid, op) {
  const h = hojeSP(), M = h.slice(0, 7), r = [], dentro = m => m >= op.mesDe && m <= op.mesAte;
  if (op.acao) DB.acoes.filter(a => a.clienteId === cid).forEach(a => {
    const nome = tipoA(a.tipoAcaoId)?.nome || 'Ação de saúde', base = { tipo: 'acao', nome, sub: a.tema || '', demo: !!a.demo };
    if (a.status === 'realizada') { const d = dataRef(a); if (dentro(d.slice(0, 7))) r.push({ ...base, est: 'realizado', data: d, mes: d.slice(0, 7), part: a.realizacao?.participantes }); }
    else if (a.status === 'agendada' && a.data >= h && op.planejados) { if (dentro(a.data.slice(0, 7))) r.push({ ...base, est: 'programado', data: a.data, mes: a.data.slice(0, 7) }); }
    else if (PRE_AGENDA.includes(a.status) && (a.data || '').slice(0, 7) >= M && op.planejados) { if (dentro(a.data.slice(0, 7))) r.push({ ...base, est: 'planejado', data: '', mes: a.data.slice(0, 7) }); }
  });
  if (op.comite) DB.comites.filter(cm => cm.clienteId === cid && !cm.retirado).forEach(cm => {
    const ap = cm.entregas.find(e => e.tipo === 'apresentacao'), em = cm.entregas.find(e => e.tipo === 'email'), P = prodsDoComite(cm).filter(Boolean), base = { tipo: 'comite', nome: 'Comitê de Saúde', sub: P.includes('odonto') ? (P.includes('saude') ? 'Saúde e Odonto' : 'Odonto') : '', demo: !!cm.demo };
    if (ap) { const m = (ap.data || '').slice(0, 7) || ap.mes || cm.mesRef; if (dentro(m)) r.push({ ...base, est: 'apresentado', data: ap.data || '', mes: m }); return; }
    if (em) { const m = (em.data || '').slice(0, 7) || em.mes || cm.mesRef; if (dentro(m)) r.push({ ...base, nome: 'Material do Comitê de Saúde', est: 'enviado', data: em.data || '', mes: m }); return; }
    if (!op.planejados || cm.falha) return;
    if (cm.andamento === 'agendado' && cm.data && cm.data >= h) { if (dentro(cm.data.slice(0, 7))) r.push({ ...base, est: 'programado', data: cm.data, mes: cm.data.slice(0, 7) }); }
    else if (cm.mesRef >= M && !(cm.data && cm.data < h)) { if (dentro(cm.mesRef)) r.push({ ...base, est: 'planejado', data: '', mes: cm.mesRef }); }
  });
  if (op.sin) DB.sinObrig.filter(o => o.clienteId === cid && !o.retirada).forEach(o => {
    const e = primeiroEnvio(o), k = contr(o.contratoId), base = { tipo: 'sin', nome: 'Relatório de sinistralidade', sub: [PRODUTOS[k?.produto], oper(k?.operadoraId)?.nome].filter(Boolean).join(' · '), demo: !!o.demo };
    if (e) { if (dentro(e.data.slice(0, 7))) r.push({ ...base, est: 'disponibilizado', data: e.data, mes: e.data.slice(0, 7) }); }
    else if (op.planejados && o.refMes >= M && dentro(o.refMes)) r.push({ ...base, est: 'planejado', data: '', mes: o.refMes });
  });
  return r.sort((a, b) => (a.mes + (a.data || '~')).localeCompare(b.mes + (b.data || '~')));
}
/* Agrupa itens iguais (tipo, nome, situação) do mesmo mês, preservando todas as datas. */
function agruparIguais(L) {
  const g = []; L.forEach(x => { const k = x.tipo + '|' + x.nome + '|' + x.est + '|' + (x.tipo === 'sin' ? (x.sub.startsWith('Odonto') ? 'odonto' : 'saude') : x.sub); let y = g.find(z => z.k === k); if (!y) g.push(y = { k, tipo: x.tipo, nome: x.nome, est: x.est, sub: x.tipo === 'sin' ? (x.sub.startsWith('Odonto') ? 'Odonto' : x.sub.startsWith('Saúde') ? 'Saúde' : '') : x.sub, itens: [] }); y.itens.push(x); });
  return g;
}
function agruparTipo(L) {
  const g = []; L.forEach(x => { const grupo = rmFeito(x.est) ? (x.est === 'enviado' ? 'enviado' : 'feito') : x.est, k = x.tipo + '|' + grupo; let y = g.find(z => z.k === k); if (!y) g.push(y = { k, tipo: x.tipo, est: x.est, itens: [], resumo: true }); y.itens.push(x); });
  return g;
}
const rmTxtEst = (est, tipo) => est === 'realizado' ? (tipo === 'acao' ? 'Realizada' : 'Realizado') : est === 'programado' ? 'Programado' : est === 'planejado' ? 'Planejado' : RM_EST[est];
const rmIcone = g => RM_IC[g.est === 'enviado' ? 'email' : g.tipo];
const rmDatas = g => { const ds = g.itens.filter(x => x.data).map(x => fmtData(x.data).slice(0, 5)); return ds.length ? ds.join(' · ') : (g.est === 'planejado' ? 'data a definir' : 'no mês'); };
function rmEmResumo(g, n) {
  const pl = n > 1; if (g.est === 'enviado') return pl ? 'Materiais do comitê enviados' : 'Material do comitê enviado';
  if (rmFeito(g.est)) return g.tipo === 'comite' ? (pl ? 'Comitês apresentados' : 'Comitê apresentado') : g.tipo === 'sin' ? (pl ? 'Disponibilizados' : 'Disponibilizado') : (pl ? 'Realizadas' : 'Realizada');
  return g.est === 'programado' ? (pl ? 'Programados' : 'Programado') : (pl ? 'Planejados' : 'Planejado');
}
function rmCartao(g, modo) {
  const n = g.itens.length, cls = rmFeito(g.est) ? (g.est === 'enviado' ? 'env' : 'ok') : g.est === 'programado' ? 'pg' : 'pl';
  let titulo, linha, em;
  if (g.resumo) { titulo = `${n} ${RM_TIPO[g.tipo][n > 1 ? 1 : 0]}`; linha = ''; em = rmEmResumo(g, n); }
  else { titulo = g.nome + (n > 1 ? ` · ${n}×` : ''); linha = modo === 'det' ? rmDatas(g) : n > 1 ? rmDatas(g) : g.itens[0].data ? fmtData(g.itens[0].data).slice(0, 5) : (g.est === 'planejado' ? 'data a definir' : ''); em = rmTxtEst(g.est, g.tipo); }
  const part = !g.resumo && modo === 'det' && n === 1 && g.itens[0].part ? `${g.itens[0].part} participantes` : '';
  const sub = !g.resumo && (modo === 'det' || g.tipo === 'sin') && g.sub ? g.sub : '';
  const ln = [linha, part].filter(Boolean).join(' · ');
  return `<div class="cd cd-${cls}"><i class="mk mk-${cls}"></i><span class="ic">${rmIcone(g)}</span><div class="tx"><b>${esc(titulo)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}${ln ? `<span>${esc(ln)}</span>` : ''}<em>${em}</em></div></div>`;
}
/* Visão anual: até 3 cartões por mês. Se passar, agrupa por tipo; se ainda passar, mostra 2 e “+N”. */
function cartoesVisao(L) {
  let g = agruparIguais(L), agr = false; // itens iguais agrupados mantêm todas as datas: nada se perde
  if (g.length > 3) { g = agruparTipo(L); agr = true; }
  let mais = 0; if (g.length > 3) { mais = g.slice(2).reduce((s, x) => s + x.itens.length, 0); g = g.slice(0, 2); agr = true; }
  return { g, mais, agr };
}
function htmlRoadmap(cid, op) {
  const c = cli(cid), ano = op.mesDe.slice(0, 4), I = itensRoadmap(cid, op), meses = mesesEntre(op.mesDe, op.mesAte), h = hojeSP();
  const demo = baseDemo() || I.some(x => x.demo), gerado = new Intl.DateTimeFormat('pt-BR', { timeZone: TZ, dateStyle: 'short' }).format(new Date());
  const visao = meses.map(m => ({ m, ...cartoesVisao(I.filter(x => x.mes === m)) })), agrupou = visao.some(v => v.agr);
  const mesMk = m => { const L = I.filter(x => x.mes === m); return !L.length ? 'vz' : L.some(x => rmFeito(x.est)) ? 'ok' : L.some(x => x.est === 'programado') ? 'pg' : 'pl'; };
  const linhaTempo = (ms, modo, cap) => `<div class="tl" style="--n:${ms.length}"><div class="tl-l"></div>${ms.map(v => `<div class="col"><div class="nd nd-${mesMk(v.m)} ${v.m === h.slice(0, 7) ? 'hoje' : ''}"><i></i><b>${MESES_C[+v.m.slice(5) - 1].toUpperCase()}</b>${!ms.every(z => z.m.slice(0, 4) === ano) || v.m.slice(0, 4) !== ano ? `<small>${v.m.slice(0, 4)}</small>` : ''}</div>
    <div class="cds">${(modo === 'visao' ? v.g : v.gs).map(g => rmCartao(g, modo === 'visao' ? 'vis' : 'det')).join('')}${v.mais ? `<div class="cd cd-mais">+${v.mais} entrega(s) neste mês</div>` : ''}${v.cont ? '<div class="cd cd-mais">continua na página seguinte</div>' : ''}${!(modo === 'visao' ? v.g : v.gs).length && !v.mais ? '<div class="vz">—</div>' : ''}</div></div>`).join('')}</div>`;
  const feitos = I.filter(x => rmFeito(x.est)), fut = I.filter(x => !rmFeito(x.est));
  const conta = (L, f) => L.filter(f).length, plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;
  const resumoF = [conta(feitos, x => x.tipo === 'acao') && plural(conta(feitos, x => x.tipo === 'acao'), 'ação de saúde realizada', 'ações de saúde realizadas'), conta(feitos, x => x.est === 'apresentado') && plural(conta(feitos, x => x.est === 'apresentado'), 'comitê apresentado', 'comitês apresentados'), conta(feitos, x => x.est === 'enviado') && plural(conta(feitos, x => x.est === 'enviado'), 'material de comitê enviado', 'materiais de comitê enviados'), conta(feitos, x => x.tipo === 'sin') && plural(conta(feitos, x => x.tipo === 'sin'), 'relatório de sinistralidade disponibilizado', 'relatórios de sinistralidade disponibilizados')].filter(Boolean);
  const resumoP = [conta(fut, x => x.tipo === 'acao') && plural(conta(fut, x => x.tipo === 'acao'), 'ação de saúde', 'ações de saúde'), conta(fut, x => x.tipo === 'comite') && plural(conta(fut, x => x.tipo === 'comite'), 'comitê de saúde', 'comitês de saúde'), conta(fut, x => x.tipo === 'sin') && plural(conta(fut, x => x.tipo === 'sin'), 'relatório de sinistralidade', 'relatórios de sinistralidade')].filter(Boolean);
  const per = op.mesDe.slice(5) === '01' && op.mesAte === ano + '-12' ? `Janeiro a dezembro de ${ano}` : `${fmtMesLongo(op.mesDe)} a ${fmtMesLongo(op.mesAte).toLowerCase()}`;
  const cab = (sub) => `<header class="hd"><div class="brand"><span class="lg">MAST</span><span class="lg2">Medicina Preventiva</span></div><div class="tt"><h1>Nossa jornada de cuidado <span>| ${ano}</span></h1><div class="cl">${esc(c.nome)}</div><div class="pr">${esc(sub)}</div></div></header>`;
  const legenda = `<div class="lgd"><span><i class="mk mk-ok"></i>Realizado</span><span><i class="mk mk-pg"></i>Programado (com data)</span><span><i class="mk mk-pl"></i>Planejado (data a definir)</span><span class="sep"></span>${op.acao ? `<span><span class="ic">${RM_IC.acao}</span>Ação de saúde</span>` : ''}${op.comite ? `<span><span class="ic">${RM_IC.comite}</span>Comitê apresentado</span><span><span class="ic">${RM_IC.email}</span>Material do comitê enviado</span>` : ''}${op.sin ? `<span><span class="ic">${RM_IC.sin}</span>Relatório de sinistralidade</span>` : ''}</div>`;
  const faixa = demo ? '<div class="demo">Exemplo com dados fictícios de demonstração</div>' : '';
  const rows = visao.length > 6 ? [visao.slice(0, Math.ceil(visao.length / 2)), visao.slice(Math.ceil(visao.length / 2))] : [visao];
  let pags = [`<section class="pg">${faixa}${cab(per)}<div class="vis">${rows.map(r => linhaTempo(r, 'visao')).join('')}</div>
    <div class="rs"><div class="rs-f"><b>O que já entregamos</b><span>${resumoF.length ? resumoF.join(' · ') : 'Nenhuma entrega no período selecionado.'}</span></div>${op.planejados ? `<div class="rs-p"><b>Próximos passos</b><span>${resumoP.length ? resumoP.join(' · ') : 'Sem novas entregas planejadas no período.'}</span></div>` : ''}</div>
    ${legenda}${agrupou ? '<p class="nt">Visão anual resumida: quando há várias iniciativas no mesmo mês, elas aparecem agrupadas. Todas as entregas estão detalhadas nas páginas seguintes.</p>' : ''}</section>`];
  if (agrupou) {
    const CAP_S = 4, CAP_T = 7, blocos = [];
    for (let i = 0; i < meses.length; i += 6) { const ms = meses.slice(i, i + 6), gs = ms.map(m => agruparIguais(I.filter(x => x.mes === m)));
      if (Math.max(0, ...gs.map(x => x.length)) <= CAP_S) blocos.push({ ms, gs, cap: CAP_S, rot: ms.length > 3 ? `${+ms[0].slice(5) <= 6 ? '1º' : '2º'} semestre` : '' });
      else for (let t = 0; t < ms.length; t += 3) blocos.push({ ms: ms.slice(t, t + 3), gs: gs.slice(t, t + 3), cap: CAP_T, rot: `${Math.floor((+ms[t].slice(5) - 1) / 3) + 1}º trimestre` }); }
    blocos.forEach(b => {
      const np = Math.max(1, ...b.gs.map(g => Math.ceil(g.length / b.cap)));
      for (let p = 0; p < np; p++) {
        const vs = b.ms.map((m, i) => ({ m, gs: b.gs[i].slice(p * b.cap, (p + 1) * b.cap), cont: b.gs[i].length > (p + 1) * b.cap }));
        if (p > 0 && !vs.some(v => v.gs.length)) continue;
        pags.push(`<section class="pg det">${faixa}${cab(`${b.rot ? b.rot + ' · ' : ''}${fmtMesLongo(b.ms[0])} a ${fmtMesLongo(b.ms[b.ms.length - 1]).toLowerCase()}${np > 1 ? ` · parte ${p + 1} de ${np}` : ''}`)}${linhaTempo(vs, 'det')}${legenda}</section>`);
      }
    });
  }
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Roadmap — ${esc(c.nome)} — ${ano}</title><style>
  @page{size:A4 landscape;margin:9mm 10mm 11mm;@bottom-left{content:"${esc(c.nome).replace(/"/g, '')} · Nossa jornada de cuidado ${ano} · gerado em ${gerado}";font:8pt Inter,Arial,sans-serif;color:#62748B}@bottom-right{content:"Página " counter(page) " de " counter(pages);font:8pt Inter,Arial,sans-serif;color:#62748B}}
  *{box-sizing:border-box}body{margin:0;font:9pt/1.3 Inter,Arial,sans-serif;color:#172B45;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .pg{position:relative;height:189mm;display:flex;flex-direction:column;gap:3mm;break-after:page;overflow:hidden}.pg:last-child{break-after:auto}
  .demo{position:absolute;top:0;right:0;background:#FFF4D6;color:#7A5300;border:1px solid #E8C770;border-radius:2mm;padding:.8mm 3mm;font-size:8pt;font-weight:600}
  .hd{display:flex;align-items:flex-end;gap:7mm;border-bottom:.6mm solid #10BDD0;padding-bottom:2.5mm}.brand{display:flex;flex-direction:column;background:#173F70;color:#fff;border-radius:2.5mm;padding:2mm 4mm;min-width:34mm}
  .lg{font-weight:800;letter-spacing:.12em;font-size:15pt}.lg2{font-size:7pt;color:#BFEFF5;letter-spacing:.04em}
  h1{margin:0;font-size:19pt;color:#173F70;font-weight:700}h1 span{color:#10BDD0;font-weight:600}.cl{font-size:13pt;font-weight:700;margin-top:.5mm}.pr{color:#62748B;font-size:8.5pt}
  .vis{flex:1;display:flex;flex-direction:column;justify-content:space-around;gap:2mm}
  .tl{position:relative;display:grid;grid-template-columns:repeat(var(--n),1fr);gap:2.4mm;padding-top:1mm}.tl-l{position:absolute;left:2mm;right:2mm;top:5.2mm;height:.9mm;background:linear-gradient(90deg,#173F70,#10BDD0);border-radius:1mm}
  .det .tl{flex:1;align-content:start}
  .col{position:relative;display:flex;flex-direction:column;align-items:stretch;min-width:0}
  .nd{position:relative;display:flex;flex-direction:column;align-items:center;margin-bottom:2mm}.nd i{width:5mm;height:5mm;border-radius:50%;background:#fff;border:.7mm solid #173F70;margin-top:2.7mm;z-index:1}
  .nd-ok i{background:#173F70}.nd-pg i{border-color:#10BDD0}.nd-pl i{border-style:dashed;border-color:#62748B}.nd-vz i{border-color:#C9D4E1}
  .nd.hoje i{box-shadow:0 0 0 1.2mm #10BDD033}.nd b{font-size:8.5pt;color:#173F70;margin-top:.8mm;letter-spacing:.06em}.nd small{font-size:6.5pt;color:#62748B}
  .cds{display:flex;flex-direction:column;gap:1.6mm}.vz{text-align:center;color:#AAB6C6;font-size:8pt}
  .cd{position:relative;display:grid;grid-template-columns:5mm 1fr;gap:1.4mm;align-items:start;background:#fff;border:.3mm solid #D5DEEA;border-radius:2mm;padding:1.6mm 1.8mm 1.6mm 2.4mm;break-inside:avoid}
  .cd .mk{position:absolute;left:-1.3mm;top:2.4mm}.cd .ic{width:5mm;height:5mm;color:#173F70}.cd .ic svg{width:100%;height:100%}
  .tx{min-width:0;display:flex;flex-direction:column}.tx b{font-size:8.3pt;line-height:1.2;overflow-wrap:anywhere}.tx span{font-size:7.4pt;color:#4B5D74;overflow-wrap:anywhere}.tx em{font-style:normal;font-size:6.9pt;font-weight:700;letter-spacing:.02em;margin-top:.4mm;text-transform:uppercase}
  .cd-ok{background:#EEF4FB;border-color:#C4D5EA}.cd-ok em{color:#173F70}.cd-env{background:#F2F5F8;border-color:#CFD8E3}.cd-env em{color:#4B5D74}.cd-env .ic{color:#4B5D74}
  .cd-pg{border:.35mm solid #10BDD0}.cd-pg em{color:#0B8796}.cd-pg .ic{color:#0B8796}.cd-pl{border:.35mm dashed #8A99AD;background:#fff}.cd-pl em{color:#62748B}.cd-pl .ic{color:#62748B}
  .cd-mais{display:block;text-align:center;font-size:7.4pt;color:#62748B;border-style:dotted;padding:1mm}
  .mk{display:inline-block;width:2.6mm;height:2.6mm;border-radius:50%;border:.5mm solid #173F70;background:#fff}.mk-ok{background:#173F70}.mk-env{background:#4B5D74;border-color:#4B5D74}.mk-pg{border-color:#10BDD0}.mk-pl{border-style:dashed;border-color:#62748B}
  .rs{display:grid;grid-template-columns:1fr 1fr;gap:3mm}.rs>div{border-radius:2mm;padding:2mm 3mm;display:flex;flex-direction:column;gap:.5mm;font-size:8.3pt}.rs b{font-size:8.5pt;color:#173F70}
  .rs-f{background:#EEF4FB}.rs-p{border:.3mm dashed #A9B6C7}
  .lgd{display:flex;flex-wrap:wrap;gap:1.5mm 4mm;align-items:center;font-size:7.6pt;color:#4B5D74}.lgd span{display:inline-flex;align-items:center;gap:1.2mm}.lgd .ic{width:3.6mm;height:3.6mm;color:#173F70;display:inline-block}.lgd .ic svg{width:100%;height:100%}.lgd .sep{width:.3mm;height:3mm;background:#C9D4E1}
  .nt{margin:0;font-size:7.6pt;color:#62748B}
  @media screen{body{background:#E9EDF2;padding:10px}.pg{background:#fff;width:277mm;margin:0 auto 10px;padding:6mm 8mm;box-shadow:0 2px 10px #0002;height:auto;min-height:189mm}}
  </style></head><body>${pags.join('')}</body></html>`;
}
/* ----- Modal: opções, prévia e impressão ----- */
function abrirRoadmap() {
  if (!pode('jor_pdf_cliente')) return toast('Sem permissão para exportar o roadmap.', 'err');
  ui.rm = rmPadrao(ui.jor); const j = ui.jor, a = j.ano;
  const ms = Array.from({ length: 12 }, (_, i) => [`${a}-${pad(i + 1, 2)}`, fmtMesLongo(`${a}-${pad(i + 1, 2)}`)]);
  abrirModal({ titulo: `Roadmap do cliente · ${esc(cli(j.clienteId).nome)}`, wide: true,
    corpo: `<div class="rm-op"><div class="fld" style="width:160px"><label for="rm_de">De</label><select class="inp" id="rm_de" data-rm="mesDe">${opts(ms, ui.rm.mesDe, null)}</select></div><div class="fld" style="width:160px"><label for="rm_ate">Até</label><select class="inp" id="rm_ate" data-rm="mesAte">${opts(ms, ui.rm.mesAte, null)}</select></div>
      <fieldset class="rm-fs"><legend>Tipos de entrega</legend>${pode('acoes_acessar') ? '<label class="check"><input type="checkbox" data-rmc="acao" checked> Ações de saúde</label>' : ''}${pode('com_ver') ? '<label class="check"><input type="checkbox" data-rmc="comite" checked> Comitês</label>' : ''}${pode('sin_ver') ? '<label class="check"><input type="checkbox" data-rmc="sin"> Sinistralidade</label>' : ''}</fieldset>
      <label class="check"><input type="checkbox" data-rmc="planejados" checked> Incluir programados e planejados</label></div>
      <p class="hint" style="margin:6px 0">Documento A4 horizontal para o cliente. Não inclui o termômetro interno, cancelamentos, falhas, justificativas, custos ou pendências. Nada é enviado automaticamente: use “Imprimir / salvar em PDF” e escolha “Salvar como PDF” no navegador.</p>
      <iframe id="rmPrev" class="pdf-prev rm-prev" title="Prévia do roadmap"></iframe>`,
    rodape: '<button class="btn" data-a="modal-fechar">Fechar</button><button class="btn btn-p" data-a="rm-imprimir">Imprimir / salvar em PDF</button>' });
  if (!pode('acoes_acessar')) ui.rm.acao = false; if (!pode('com_ver')) ui.rm.comite = false; if (!pode('sin_ver')) ui.rm.sin = false;
  previaRoadmap();
}
function previaRoadmap() { const f = $('#rmPrev'); if (!f) return; if (ui.rm.mesAte < ui.rm.mesDe) ui.rm.mesAte = ui.rm.mesDe; f.srcdoc = htmlRoadmap(ui.jor.clienteId, ui.rm); }
document.addEventListener('change', ev => { const t = ev.target; if (!ui.rm || !$('#rmPrev')) return;
  if (t.dataset.rm) { ui.rm[t.dataset.rm] = t.value; previaRoadmap(); } if (t.dataset.rmc) { ui.rm[t.dataset.rmc] = t.checked; previaRoadmap(); } });
Object.assign(acoesClique, {
  'rm-abrir': () => abrirRoadmap(),
  'rm-imprimir': () => { const f = $('#rmPrev'); try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { toast('A impressão não está disponível nesta visualização. Abra o arquivo do protótipo diretamente no navegador.', 'err'); } },
});
/* ---- src/28_regras_v8.js ---- */
/* ===================== v8.0 · Regras da especificação de 01/12/2026 ===================== */
/* 1) Bases de Sinistralidade por item, com a regra vigente gravada em cada obrigação.
   Odonto: tabela de sinistralidade. Saúde: tabela de sinistralidade + base de ativos + base aberta (quando a operadora disponibiliza).
   "Bases completas" = data do último recebimento exigido. A regra fica na obrigação: mudar o contrato depois NÃO recalcula
   obrigações antigas em silêncio; a correção é feita pelo ADM Master, com justificativa e histórico (verificado no servidor). */
const ITENS_BASE_PADRAO = {
  odonto: [{ k: 'tabela_sin', t: 'Tabela de sinistralidade' }],
  saude: [{ k: 'tabela_sin', t: 'Tabela de sinistralidade' }, { k: 'ativos', t: 'Base de ativos' }, { k: 'base_aberta', t: 'Base aberta da operadora', seBaseAberta: true }],
};
const PRAZO_REGRA = { amil_dia10: 'Amil: dia 10 do mês de referência (dia útil seguinte, quando necessário)', '7du': '7 dias úteis após o recebimento da última base exigida (sem contar o dia do recebimento)' };
function itensBaseContrato(k, baseAberta) {
  const prod = k?.produto === 'odonto' ? 'odonto' : 'saude';
  const L = (DB.config?.basesRegras?.[prod] || ITENS_BASE_PADRAO[prod]);
  const ba = baseAberta === undefined ? k?.baseAberta === true : baseAberta === true;
  return L.filter(i => !i.seBaseAberta || (prod === 'saude' && ba)).map(i => ({ k: i.k, t: i.t }));
}
/* Regra vigente no momento da geração da obrigação. */
function regraSinAtual(k) {
  return { produto: k?.produto || '', baseAberta: k?.produto === 'saude' ? k?.baseAberta === true : false, bases: itensBaseContrato(k),
    prazo: ehAmil(k?.operadoraId) ? 'amil_dia10' : '7du', em: new Date().toISOString(), por: usr().nome || 'Sistema' };
}
const regraIgual = (a, b) => a && b && a.prazo === b.prazo && a.baseAberta === b.baseAberta && a.produto === b.produto
  && (a.bases || []).map(i => i.k).join() === (b.bases || []).map(i => i.k).join();
/* Garante a estrutura por item; obrigações sem itens (anteriores à v8) são convertidas sem alterar a situação já registrada. */
function normalizarBases(o) {
  if (!o) return o;
  if (!o.regra) o.regra = Object.assign(regraSinAtual(contr(o.contratoId)), { em: '', por: 'Regra não registrada na origem' });
  if (!Array.isArray(o.basesItens)) {
    const completas = o.bases === 'completas' && o.dataBasesCompletas;
    o.basesItens = (o.regra.bases || []).map(i => ({ k: i.k, t: i.t, data: completas ? o.dataBasesCompletas : '', em: '', por: '' }));
  }
  if (!Array.isArray(o.basesHist)) o.basesHist = [];
  if (!Array.isArray(o.regraHist)) o.regraHist = [];
  return o;
}
/* Situação e data de bases completas derivadas dos itens exigidos pela regra da obrigação. */
function recalcBases(o) {
  const exig = (o.regra?.bases || []).map(i => i.k), it = (o.basesItens || []).filter(i => exig.includes(i.k));
  const rec = it.filter(i => i.data);
  if (exig.length && rec.length === exig.length) { o.bases = 'completas'; o.dataBasesCompletas = rec.map(i => i.data).sort().pop(); }
  else { o.bases = rec.length ? 'parciais' : 'aguardando'; o.dataBasesCompletas = ''; }
  return o;
}
function textoRegraSin(o) {
  const r = o.regra; if (!r) return 'Regra não registrada';
  return `${r.produto === 'odonto' ? 'Odonto' : r.produto === 'saude' ? 'Saúde' : 'Produto não informado'} · bases exigidas: ${(r.bases || []).map(i => i.t).join(', ') || 'nenhuma'}${r.produto === 'saude' ? ` · base aberta: ${r.baseAberta ? 'sim' : 'não'}` : ''} · prazo: ${PRAZO_REGRA[r.prazo] || r.prazo}`;
}
/* Corpo da seção "Recebimento das bases" do detalhe da obrigação. */
function blocoBasesSin(o, s) {
  normalizarBases(o);
  const k = contr(o.contratoId), atual = k ? regraSinAtual(k) : null, difere = atual && !regraIgual(o.regra, atual);
  const linhas = (o.basesItens || []).map(i => `<tr><td>${esc(i.t)}</td><td>${i.data ? `<span class="badge st-realizada">Recebida</span> ${fmtData(i.data)}` : '<span class="badge st-pendente">Pendente</span>'}</td><td class="small muted">${i.por ? esc(i.por) + (i.em ? ' · ' + fmtDataHora(i.em) : '') : ''}</td></tr>`).join('');
  return `<table class="tbl tbl-c"><thead><tr><th>Base exigida</th><th>Recebimento</th><th>Registrado por</th></tr></thead><tbody>${linhas || '<tr><td colspan="3" class="muted">Nenhuma base exigida pela regra.</td></tr>'}</tbody></table>
    <dl class="kv" style="margin-top:8px"><div><dt>Situação das bases</dt><dd>${BASES_SIN[o.bases]}${o.dataBasesCompletas ? ' · completas em ' + fmtData(o.dataBasesCompletas) : ''}</dd></div>
    <div><dt>Prazo interno</dt><dd>${s.amil ? `${fmtData(s.p.data)} · Amil, não depende das bases` : s.p.data ? `${fmtData(s.p.data)} · 7 dias úteis` : 'Inicia quando todas as bases exigidas forem recebidas'}</dd></div>
    <div><dt>Marco para justificativa</dt><dd>${fmtData(s.marco)} · dia ${s.amil ? 10 : 15}</dd></div>
    <div><dt>Regra aplicada</dt><dd>${esc(textoRegraSin(o))}<div class="l2">${o.regra?.em ? 'Registrada em ' + fmtDataHora(o.regra.em) + ' · ' + esc(o.regra.por) : esc(o.regra?.por || '')}</div></dd></div></dl>
    ${difere ? `<div class="alert alert-warn" style="margin-top:6px">O contrato hoje exige outra regra (${esc(textoRegraSin({ regra: atual }))}). A obrigação mantém a regra registrada; ${ehAdm() ? 'use "Corrigir regra" se a correção for devida.' : 'somente o ADM Master pode corrigi-la, com justificativa.'}</div>` : ''}
    ${s.k === 'aguardando' ? '<p class="hint">Aguardando operadora: fora da medição do prazo interno e visível como impacto da operadora.</p>' : ''}
    ${(o.regraHist || []).length ? `<details style="margin-top:6px"><summary>Correções da regra (${o.regraHist.length})</summary><ul class="hist">${o.regraHist.slice().reverse().map(h => `<li>${esc(h.de)} → ${esc(h.para)}<div>${esc(h.justificativa)}</div><div class="l2">${esc(h.por)} · ${fmtDataHora(h.em)}</div></li>`).join('')}</ul></details>` : ''}`;
}
function modalBasesSin(o) {
  normalizarBases(o);
  const hoje = hojeSP();
  modalForm(`Recebimento das bases · ${o.id}`, `<p class="full hint">${esc(nomeContrato(contr(o.contratoId)))} · referência ${fmtMesLongo(o.refMes)}. Marque cada base recebida e informe a data. O prazo de 7 dias úteis começa no dia útil seguinte ao recebimento da última base exigida.${amilSin(o) ? ' Amil: o prazo é o dia 10 e não depende das bases; o registro serve de controle.' : ''}</p>
    ${(o.basesItens || []).map((i, n) => `<div class="fld c6"><label><input type="checkbox" id="bi_ck_${n}" ${i.data ? 'checked' : ''}> ${esc(i.t)}</label></div>
      <div class="fld c6"><label for="bi_dt_${n}">Data do recebimento</label><input type="date" class="inp" id="bi_dt_${n}" value="${i.data}" max="${hoje}"><div class="err-msg" id="err_bi_dt_${n}"></div></div>`).join('')}`, () => {
    const e = {}, novo = (o.basesItens || []).map((i, n) => {
      const ck = $('#bi_ck_' + n).checked, d = ck ? mv('bi_dt_' + n) : '';
      if (ck && !d) e['bi_dt_' + n] = 'Informe a data.'; if (d && d > hoje) e['bi_dt_' + n] = 'Data futura.';
      return { i, d };
    });
    if (mostrarErros(e, $('#modalRoot'))) return false;
    const mud = novo.filter(x => x.d !== x.i.data);
    if (!mud.length) return true;
    const agora = new Date().toISOString(), por = usr().nome;
    mud.forEach(({ i, d }) => { o.basesHist.push({ em: agora, por, base: i.k, de: i.data, para: d }); i.data = d; i.em = agora; i.por = por; });
    const antes = BASES_SIN[o.bases]; recalcBases(o);
    histSin(o, 'Bases', mud.map(({ i, d }) => `${i.t}: ${d ? 'recebida em ' + fmtData(d) : 'recebimento removido'}`).join('; ') + ` · situação ${antes} → ${BASES_SIN[o.bases]}${o.dataBasesCompletas ? ' (' + fmtData(o.dataBasesCompletas) + ')' : ''}`);
    toast('Bases atualizadas.'); return true;
  }, () => (o.basesItens || []).forEach((i, n) => { const ck = $('#bi_ck_' + n), dt = $('#bi_dt_' + n);
    const sync = () => { dt.disabled = !ck.checked; if (ck.checked && !dt.value) dt.value = hoje; }; ck.addEventListener('change', sync); sync(); }));
}
/* Correção da regra (somente ADM Master; o servidor exige justificativa de 10+ caracteres em regraHist). */
function modalRegraSin(o) {
  normalizarBases(o);
  if (!ehAdm()) return toast('Somente ADM Master pode corrigir a regra.', 'warn');
  const k = contr(o.contratoId), prod = o.regra.produto === 'odonto' ? 'odonto' : 'saude';
  const todos = (DB.config?.basesRegras?.[prod] || ITENS_BASE_PADRAO[prod]), exig = (o.regra.bases || []).map(i => i.k);
  modalForm(`Corrigir regra de bases e prazo · ${o.id}`, `<p class="full hint">Regra atual da obrigação: ${esc(textoRegraSin(o))}.</p>
    <div class="fld full"><span class="lbl">Bases exigidas</span>${todos.map(i => `<label style="display:block"><input type="checkbox" class="rg-b" value="${i.k}" data-t="${esc(i.t)}" ${exig.includes(i.k) ? 'checked' : ''}> ${esc(i.t)}</label>`).join('')}</div>
    ${fld('rg_prazo', 'Regra de prazo', `<select class="inp" id="rg_prazo">${opts(Object.entries(PRAZO_REGRA), o.regra.prazo, null)}</select>`, { cls: 'full' })}
    ${k ? `<p class="full"><button type="button" class="linkbtn" id="rg_atual">Preencher com a regra atual do contrato</button></p>` : ''}
    ${fld('rg_just', 'Justificativa', '<textarea class="inp" id="rg_just" maxlength="500"></textarea>', { req: 1, cls: 'full', hint: 'Mínimo de 10 caracteres. Fica no histórico da obrigação.' })}`, () => {
    const just = mv('rg_just').trim(), bases = $$('.rg-b').filter(x => x.checked).map(x => ({ k: x.value, t: x.dataset.t })), prazo = mv('rg_prazo');
    const e = {}; if (just.length < 10) e.rg_just = 'Justificativa com pelo menos 10 caracteres.';
    if (mostrarErros(e, $('#modalRoot'))) return false;
    const nova = { produto: o.regra.produto, baseAberta: bases.some(b => b.k === 'base_aberta'), bases, prazo, em: new Date().toISOString(), por: usr().nome };
    if (regraIgual(o.regra, nova)) { toast('A regra informada é igual à atual.', 'warn'); return false; }
    const de = textoRegraSin(o), para = textoRegraSin({ regra: nova });
    o.regraHist.push({ em: nova.em, por: nova.por, de, para, anterior: o.regra, justificativa: just });
    o.regra = nova;
    const ant = {}; (o.basesItens || []).forEach(i => { ant[i.k] = i; });
    o.basesItens = bases.map(b => ant[b.k] ? Object.assign({}, ant[b.k], { t: b.t }) : { k: b.k, t: b.t, data: '', em: '', por: '' });
    recalcBases(o); histSin(o, 'Correção de regra', `${de} → ${para}. Justificativa: ${just}`);
    toast('Regra corrigida.'); return true;
  }, () => { const b = $('#rg_atual'); if (b) b.addEventListener('click', () => { const r = regraSinAtual(k), ks = r.bases.map(i => i.k); $$('.rg-b').forEach(x => { x.checked = ks.includes(x.value); }); $('#rg_prazo').value = r.prazo; }); });
}
Object.assign(acoesClique, { 'sn-regra': () => modalRegraSin(snAtual()) });

/* 2) Comitê adicional: acima da meta anual do cliente exige solicitação, aprovação do ADM Master e só então a criação.
   O comitê criado guarda aprovador, data e justificativa, recebe a marca "Adicional" e NÃO altera a meta. */
const SIT_APROV = { pendente: ['Aguardando ADM Master', 'st-pendente'], aprovada: ['Aprovada', 'st-realizada'], recusada: ['Recusada', 'st-cancelada'] };
const comitesNaMeta = (cid, ano) => DB.comites.filter(cm => cm.clienteId === cid && cm.ano === ano && !cm.retirado && !cm.adicional).length;
function solicitarComiteAdicional({ clienteId, mesRef, contratoIds, motivo, renovacao }) {
  DB.seqAprov = (DB.seqAprov || 0) + 1;
  const c = cli(clienteId), ano = +mesRef.slice(0, 4), agora = new Date().toISOString();
  const sol = { id: 'CA-' + pad(DB.seqAprov, 4), clienteId, mesRef, contratoIds: contratoIds || [], motivo, renovacao: renovacao || null, situacao: 'pendente',
    meta: metaComitesCli(c, ano), noAno: comitesNaMeta(clienteId, ano), solicitadoPor: usr().nome, solicitadoEm: agora, decisao: null, comiteId: '',
    aprovacaoHist: [{ em: agora, por: usr().nome, texto: `Solicitado: ${motivo}` }] };
  DB.comAprovacoes.push(sol);
  histCli(c, 'Planejamento de Comitês', `${sol.id}: comitê adicional solicitado para ${fmtMes(mesRef)} (meta ${sol.meta}, já planejados ${sol.noAno}). Motivo: ${motivo}.`);
  return sol;
}
function modalSolicitarAdicional(pre = {}) {
  modalForm('Solicitar comitê adicional', `<p class="full hint">Use quando a meta anual do cliente já estiver coberta e for necessário mais um comitê (por exemplo, para atender a janela de renovação de Saúde de 4 a 6 meses antes). O ADM Master decide; a meta não muda.</p>
    ${fld('sa_cli', 'Cliente', `<select class="inp" id="sa_cli">${opts(cliOpts(c => cliAtivo(c) && !somenteOdonto(c.id)), pre.clienteId || '')}</select>`, { req: 1, cls: 'c6' })}
    ${fld('sa_mes', 'Mês sugerido', `<input class="inp" type="month" id="sa_mes" value="${pre.mesRef || ''}">`, { req: 1, cls: 'c6' })}
    ${fld('sa_mot', 'Motivo', `<textarea class="inp" id="sa_mot" maxlength="300">${esc(pre.motivo || '')}</textarea>`, { req: 1, cls: 'full' })}`, () => {
    const c = mv('sa_cli'), m = mv('sa_mes'), mot = mv('sa_mot'), e = {};
    if (!c) e.sa_cli = 'Selecione o cliente.'; if (!m) e.sa_mes = 'Informe o mês.'; if (mot.length < 10) e.sa_mot = 'Descreva o motivo (mínimo de 10 caracteres).';
    if (c && m && DB.comAprovacoes.some(a => a.clienteId === c && a.mesRef === m && a.situacao === 'pendente')) e.sa_mes = 'Já existe solicitação pendente para este cliente e mês.';
    if (mostrarErros(e, $('#modalRoot'))) return false;
    const sol = solicitarComiteAdicional({ clienteId: c, mesRef: m, contratoIds: contratosCli(c).filter(k => kAtivo(k)).map(k => k.id), motivo: mot, renovacao: pre.renovacao });
    toast(`Solicitação ${sol.id} enviada para o ADM Master.`); return true;
  });
}
function decidirAdicional(id, aprovar) {
  const a = byId(DB.comAprovacoes, id); if (!a || a.situacao !== 'pendente') return;
  if (!ehAdm()) return toast('Somente ADM Master aprova ou recusa comitê adicional.', 'warn');
  modalMotivo(aprovar ? `Aprovar ${a.id}` : `Recusar ${a.id}`, 'Justificativa da decisão', aprovar ? 'Aprovar e criar comitê' : 'Recusar', just => {
    if (just.trim().length < 5) return toast('Registre a justificativa da decisão.', 'warn');
    const agora = new Date().toISOString(), por = usr().nome;
    a.situacao = aprovar ? 'aprovada' : 'recusada'; a.decisao = { justificativa: just.trim(), por, em: agora };
    a.aprovacaoHist.push({ em: agora, por, texto: `${aprovar ? 'Aprovada' : 'Recusada'}: ${just.trim()}` });
    let cm = null;
    if (aprovar) {
      cm = novoComiteBase({ clienteId: a.clienteId, mesRef: a.mesRef, origem: 'adicional', adicional: { aprovacaoId: a.id, aprovadoPor: por, aprovadoEm: agora, justificativa: just.trim() } });
      if (a.contratoIds?.length) cm.contratoIds = a.contratoIds.filter(k => contr(k));
      histCom(cm, 'Cadastro', `Comitê adicional criado após aprovação de ${por} (${a.id}). Motivo: ${a.motivo}. Justificativa: ${just.trim()}`);
      DB.comites.push(cm); a.comiteId = cm.id;
    }
    histCli(cli(a.clienteId), 'Planejamento de Comitês', `${a.id} ${aprovar ? 'aprovada' : 'recusada'} por ${por}: ${just.trim()}${cm ? ` · ${cm.id} criado como adicional (meta inalterada)` : ''}.`);
    const p = salvar(); fecharModal(); render();
    if (p) p.then(ok => { if (ok) toastAgora(aprovar ? `Aprovado. ${cm.id} criado como comitê adicional.` : 'Solicitação recusada.'); });
  });
}
function alertasRenovAdicional(ano) {
  if (ano < REGRA_COMITE.inicio) return [];
  const r = [];
  DB.clientes.filter(c => c.modulos?.comites && cliAtivo(c)).forEach(c => {
    const meta = metaComitesCli(c, ano); if (!meta) return;
    if (comitesNaMeta(c.id, ano) < meta) return;
    renovacoesCli(c.id, ano).filter(renovAtencao).forEach(x => {
      if (DB.comAprovacoes.some(a => a.clienteId === c.id && a.renovacao?.contratoId === x.k.id && a.renovacao?.data === x.r && a.situacao !== 'recusada')) return;
      r.push({ c, x });
    });
  });
  return r;
}
function blocoAprovacoesCom() {
  if (!pode('com_ver')) return '';
  const ano = +(ui.com?.ano || hojeSP().slice(0, 4)), g = pode('com_gerenciar'), adm = ehAdm();
  const pend = DB.comAprovacoes.filter(a => a.situacao === 'pendente'), rec = DB.comAprovacoes.filter(a => a.situacao !== 'pendente').sort((a, b) => (b.decisao?.em || '').localeCompare(a.decisao?.em || '')).slice(0, 5);
  const alertas = g ? alertasRenovAdicional(ano) : [];
  if (!pend.length && !rec.length && !alertas.length) return '';
  const linha = a => `<tr><td><b>${a.id}</b></td><td>${esc(cli(a.clienteId)?.nome || a.clienteId)}</td><td>${fmtMes(a.mesRef)}</td><td>${esc(a.motivo)}<div class="l2">${esc(a.solicitadoPor)} · ${fmtDataHora(a.solicitadoEm)} · meta ${a.meta ?? '—'}, planejados ${a.noAno ?? '—'}</div></td>
    <td><span class="badge ${SIT_APROV[a.situacao][1]}">${SIT_APROV[a.situacao][0]}</span>${a.decisao ? `<div class="l2">${esc(a.decisao.por)} · ${fmtDataHora(a.decisao.em)}<br>${esc(a.decisao.justificativa)}</div>` : ''}${a.comiteId ? `<div><a href="#comite-${a.comiteId}">${a.comiteId}</a></div>` : ''}</td>
    <td class="act">${a.situacao === 'pendente' && adm ? `<button class="btn btn-sm btn-p" data-a="ca-aprovar" data-id="${a.id}">Aprovar</button> <button class="btn btn-sm" data-a="ca-recusar" data-id="${a.id}">Recusar</button>` : ''}</td></tr>`;
  return `<div class="panel" style="margin:12px 0"><div class="sec-h"><h2>Comitês adicionais</h2>${g ? '<button class="btn btn-sm" data-a="ca-solicitar">Solicitar comitê adicional</button>' : ''}</div>
    ${alertas.length ? `<div class="alert alert-warn" style="margin:8px 0"><b>Renovação de Saúde sem comitê na janela de 4 a 6 meses e meta anual já coberta:</b><ul>${alertas.map(({ c, x }) => `<li>${esc(c.nome)} · ${esc(nomeContrato(x.k))} · renovação ${fmtData(x.r)} (janela ${fmtMes(x.de)} a ${fmtMes(x.ate)}) <button class="linkbtn" data-a="ca-solicitar" data-c="${c.id}" data-m="${addMesYM(ym(x.r), -5)}" data-k="${x.k.id}" data-r="${x.r}">Propor comitê adicional</button></li>`).join('')}</ul></div>` : ''}
    ${pend.length || rec.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Solicitação</th><th>Cliente</th><th>Mês</th><th>Motivo</th><th>Situação</th><th></th></tr></thead><tbody>${pend.map(linha).join('')}${rec.map(linha).join('')}</tbody></table></div>` : ''}
    <p class="hint">Somente o ADM Master aprova. O comitê adicional não muda a meta anual do cliente e aparece com a marca "Adicional".</p></div>`;
}
(() => {
  const pg = PAGINAS.comites;
  PAGINAS.comites = r => { const h = pg(r), i = h.indexOf('<div class="tabs"'); return i < 0 ? h : h.slice(0, i) + blocoAprovacoesCom() + h.slice(i); };
  const pc = PAGINAS.comite;
  PAGINAS.comite = r => { const h = pc(r), cm = comite(r.id); if (!cm?.adicional) return h;
    const a = cm.adicional, j = h.indexOf('</h1>');
    return j < 0 ? h : h.slice(0, j) + ' <span class="tag tag-ad">Adicional</span>' + h.slice(j, j + 5) + `<div class="alert alert-info" style="margin:6px 0">Comitê adicional aprovado por ${esc(a.aprovadoPor)} em ${fmtDataHora(a.aprovadoEm)} (${esc(a.aprovacaoId)}): ${esc(a.justificativa)}. Não altera a meta anual.</div>` + h.slice(j + 5); };
})();
pendOutrosModulos = (orig => () => {
  const r = orig();
  if (DB && ehAdm()) DB.comAprovacoes.filter(a => a.situacao === 'pendente').forEach(a => r.push({ mod: 'comites', clienteId: a.clienteId, ref: a.id, link: '#comites', quando: fmtMes(a.mesRef), data: a.solicitadoEm.slice(0, 10), resp: a.solicitadoPor, ops: [], entrega: 'Comitê adicional', tipo: 'Aprovação de comitê adicional', texto: `${a.motivo} · solicitado por ${a.solicitadoPor}`, ord: 1 }));
  return r;
})(pendOutrosModulos);
Object.assign(acoesClique, {
  'ca-solicitar': el => modalSolicitarAdicional(el.dataset.c ? { clienteId: el.dataset.c, mesRef: el.dataset.m, renovacao: { contratoId: el.dataset.k, data: el.dataset.r }, motivo: `Renovação de Saúde em ${fmtData(el.dataset.r)} sem comitê na janela de 4 a 6 meses antes; meta anual já coberta.` } : {}),
  'ca-aprovar': el => decidirAdicional(el.dataset.id, true),
  'ca-recusar': el => decidirAdicional(el.dataset.id, false),
});
/* ---- src/94_admin.js ---- */
/* ===================== Administração (v8.0: usuários reais no Supabase) ===================== */
/* Dois perfis: ADM Master (acesso completo) e Usuário com permissões individuais. Alterações de acesso passam pelas
   funções do servidor, que conferem se quem pede é ADM Master ativo; nenhum usuário altera o próprio acesso. */
const PERMS_VISUALIZACAO = ['acoes_acessar', 'pend_ver', 'cad_consultar', 'csat_ver', 'csat_detalhe', 'com_ver', 'sin_ver', 'ind_operacionais', 'ind_comites', 'ind_sinistro', 'jor_ver', 'jor_aderencia'];
const ADM_CACHE = { carregado: 0, pessoas: [], uso: null, orfaos: [], audit: [], erro: '' };
async function carregarAdmin(forcar) {
  if (!ehAdm() || ADM_CACHE.carregando || (!forcar && Date.now() - ADM_CACHE.carregado < 30000)) return;
  ADM_CACHE.carregando = true;
  try {
    const sb = NUVEM.sb;
    const [p, u, o, a] = await Promise.all([sb.rpc('admin_listar_pessoas'), sb.rpc('admin_uso_armazenamento'), sb.rpc('admin_anexos_sem_vinculo'),
      sb.from('auditoria').select('em,usuario_nome,tabela,registro_id,operacao,versao').order('em', { ascending: false }).limit(40)]);
    [p, u, o, a].forEach(r => { if (r.error) throw r.error; });
    await carregarUsuariosAdmin();
    Object.assign(ADM_CACHE, { pessoas: p.data, uso: u.data, orfaos: o.data, audit: a.data, carregado: Date.now(), erro: '' });
  } catch (e) { ADM_CACHE.erro = textoErro(e).txt; }
  ADM_CACHE.carregando = false;
  if (rotaAtual().menu === 'administracao') render();
}
posRender.administracao = () => carregarAdmin(false);
async function funcaoAdmin(acao, dados) {
  const nome = NUVEM.cfg.funcaoAdmin || 'admin-usuarios';
  const { data, error } = await NUVEM.sb.functions.invoke(nome, { body: { acao, ...dados, redirectTo: location.origin + location.pathname } });
  if (error) {
    const st = error.context?.status; let msg = error.message;
    try { const b = await error.context.json(); msg = b.erro || msg; } catch (e) { }
    if (!st || st === 404) throw Object.assign(new Error('A função de servidor "' + nome + '" não está publicada. Use o painel do Supabase (Authentication › Users) conforme o manual.'), { ausente: true });
    throw new Error(msg);
  }
  return data;
}
const fmtMB = b => b == null ? '—' : (b / 1048576).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' MB';
function situacaoPessoa(p) {
  if (!p.email) return ['Sem e-mail vinculado', 'st-pendente'];
  if (!p.conta_existe) return ['E-mail informado · enviar convite', 'st-precificacao'];
  if (!p.conta_confirmada) return ['Convite enviado · aguardando a pessoa criar a senha', 'st-agendada'];
  return ['Conta confirmada', 'st-realizada'];
}
function paginaAdmin() {
  const A = ADM_CACHE, pend = A.pessoas.filter(p => !p.user_id);
  const linhaU = u => { const ef = TODAS_PERMS.filter(k => temPerm({ ...u, ativo: true }, k)); const vis = u.perfil !== 'ADM' && PERMS_VISUALIZACAO.every(k => ef.includes(k)) && ef.length === PERMS_VISUALIZACAO.length;
    return `<tr class="click" data-a="usr-abrir" data-id="${u.id}"><td><b>${esc(u.nome)}</b>${u.id === NUVEM.eu.id ? ' <span class="tag">você</span>' : ''}</td><td>${esc(u.email)}</td><td>${u.perfil === 'ADM' ? 'ADM Master' : 'Usuário'}</td>
      <td>${u.perfil === 'ADM' ? 'Acesso completo' : vis ? 'Visualização de todas as telas' : `${ef.length} de ${TODAS_PERMS.length} permissões`}</td>
      <td>${u.ativo ? 'Ativo' : '<span class="badge st-cancelada nodot">Inativo</span>'}<div class="l2">${u.confirmado === false ? 'e-mail não confirmado' : u.ultimoAcesso ? 'último acesso ' + fmtDataHora(u.ultimoAcesso) : 'nunca acessou'}${u.bloqueado ? ' · login bloqueado' : ''}</div></td>
      <td class="act"><a class="btn btn-sm" href="#usuario-${u.id}">Editar</a></td></tr>`; };
  return `<div class="page-head"><div><h1>Administração</h1><p class="sub">Usuários, permissões, integrações e auditoria. Somente ADM Master.</p></div>
    <div class="actions"><button class="btn" data-a="adm-recarregar">Atualizar</button><a class="btn btn-p" href="#novo-usuario">${IC.mais}Nova pessoa autorizada</a></div></div>
  ${A.erro ? `<div class="alert alert-err">${esc(A.erro)}</div>` : ''}
  <div class="panel"><div class="sec" style="border-top:0"><div class="sec-h"><h2>Usuários com acesso</h2><span class="hint">${DB.usuarios.filter(u => u.ativo).length} ativo(s) · ${DB.usuarios.filter(u => u.perfil === 'ADM' && u.ativo).length} ADM Master</span></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Acessos</th><th>Situação</th><th class="act"></th></tr></thead><tbody>
    ${DB.usuarios.map(linhaU).join('') || '<tr><td colspan="6" class="muted">Nenhum usuário.</td></tr>'}</tbody></table></div>
    <p class="hint" style="margin-top:8px">Inativar um usuário corta o acesso aos dados na hora, mesmo com a sessão aberta. O sistema não permite ficar sem ADM Master ativo.</p></div></div>
  <div class="panel adm-sec"><div class="sec" style="border-top:0"><div class="sec-h"><h2>Pessoas autorizadas aguardando conta</h2><span class="hint">${pend.length} pessoa(s)</span></div>
    ${pend.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Nome</th><th>Perfil previsto</th><th>E-mail</th><th>Situação</th><th class="act"></th></tr></thead><tbody>
    ${pend.map(p => { const [t, c] = situacaoPessoa(p); return `<tr><td><b>${esc(p.nome)}</b>${p.observacao ? `<div class="l2">${esc(p.observacao)}</div>` : ''}</td><td>${p.adm ? 'ADM Master' : 'Usuário'}</td><td>${p.email ? esc(p.email) : '<span class="muted">não informado</span>'}</td>
      <td><span class="badge ${c}">${t}</span></td><td class="act nowrap"><a class="btn btn-sm" href="#pessoa-${p.id}">${p.email ? 'Editar' : 'Informar e-mail'}</a>${p.email && !p.conta_existe ? ` <button class="btn btn-sm btn-p" data-a="adm-convidar" data-id="${p.id}">Enviar convite</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>`
      : '<p class="muted">Nenhuma pessoa aguardando.</p>'}
    <details style="margin-top:10px"><summary>Como liberar o acesso de uma pessoa</summary><ol class="small">
      <li>Clique em <b>Informar e-mail</b>, digite o e-mail corporativo real da pessoa, confira o perfil e as permissões e salve.</li>
      <li>Clique em <b>Enviar convite</b> (requer a função de servidor publicada) ou, no painel do Supabase, abra <b>Authentication › Users › Add user › Send invitation</b> com o mesmo e-mail.</li>
      <li>A pessoa recebe o e-mail, cria a senha e entra. O perfil é ligado automaticamente pelo e-mail; sem autorização prévia, uma conta não vê nenhum dado.</li></ol></details></div></div>
  <div class="panel adm-sec"><div class="sec" style="border-top:0"><div class="sec-h"><h2>Integrações</h2></div>
    <dl class="kv"><div><dt>Microsoft 365 · Outlook (agenda de ações e comitês)</dt><dd><span class="badge st-cancelada nodot">Desativada</span><div class="l2">Preparação futura: campos e interface prontos; nenhum convite, notificação ou lembrete é enviado. Não exige credenciais Microsoft.</div></dd></div>
    <div><dt>Lembretes por e-mail (7 dias e 1 dia antes)</dt><dd><span class="badge st-cancelada nodot">Desativados</span><div class="l2">Registrados como configuração futura (${esc((DB.config.integracoes?.outlook?.lembretesDias || [7, 1]).join(' e '))} dias antes).</div></dd></div>
    <div><dt>Mast Digital</dt><dd><span class="badge st-cancelada nodot">Sem integração</span><div class="l2">Recebimentos de bases e envios são registrados manualmente.</div></dd></div></dl></div></div>
  <div class="panel adm-sec"><div class="sec" style="border-top:0"><div class="sec-h"><h2>Armazenamento</h2></div>
    ${A.uso ? `<dl class="kv"><div><dt>Banco de dados</dt><dd>${fmtMB(A.uso.bytes_banco)} <span class="l2">limite do plano gratuito: 500 MB</span></dd></div><div><dt>Anexos (Storage privado)</dt><dd>${A.uso.arquivos} arquivo(s) · ${fmtMB(A.uso.bytes_arquivos)} <span class="l2">limite do plano gratuito: 1 GB · 10 MB por arquivo nesta aplicação</span></dd></div>
      <div><dt>Arquivos sem vínculo</dt><dd>${A.orfaos.length ? `<span class="badge st-pendente">${A.orfaos.length}</span><div class="l2">${A.orfaos.slice(0, 5).map(o => esc(o.caminho)).join('<br>')}</div><div class="l2">Envios interrompidos. Podem ser removidos no painel do Supabase (Storage › anexos).</div>` : 'Nenhum'}</dd></div></dl>` : '<p class="muted">Carregando…</p>'}</div></div>
  <div class="panel adm-sec"><div class="sec" style="border-top:0"><div class="sec-h"><h2>Auditoria recente</h2><span class="hint">Autor e horário registrados pelo servidor. Ninguém altera ou apaga estes registros pelo sistema.</span></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Quando</th><th>Quem</th><th>O quê</th><th>Registro</th></tr></thead><tbody>
    ${A.audit.map(x => `<tr><td class="nowrap">${fmtDataHora(x.em)}</td><td>${esc(x.usuario_nome || '—')}</td><td>${esc(x.operacao)} · ${esc(x.tabela)}</td><td>${esc(x.registro_id)}${x.versao ? ` <span class="l2">v${x.versao}</span>` : ''}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Sem registros.</td></tr>'}</tbody></table></div></div></div>`;
}
function formPermissoes(u) {
  const adm = u.perfil === 'ADM';
  const grupos = PERMS.map(g => `<div class="perm-g"><h3>${g.grupo}</h3>${g.itens.map(([k, l, deps]) => {
    const depsOk = deps.every(d => u.perms.includes(d)), on = adm || u.perms.includes(k), dis = adm || !depsOk;
    return `<label class="check ${dis && !adm ? 'dis' : ''}"><input type="checkbox" data-perm="${k}" ${on ? 'checked' : ''} ${dis ? 'disabled' : ''}><span>${l}${deps.length && !adm ? `<span class="dep">Requer: ${deps.map(d => PERM_LABEL[d]).join(' e ')}</span>` : ''}</span></label>`; }).join('')}</div>`).join('');
  return `<div class="sec"><div class="sec-h"><h2>Permissões</h2>${adm ? '' : '<button type="button" class="btn btn-sm" data-a="adm-vis">Aplicar “visualização de todas as telas”</button>'}</div>
    <p class="hint" style="margin-bottom:8px">${adm ? 'ADM Master possui todas as permissões.' : 'Visualização não concede edição, exclusão, valores, exportações nem administração de usuários. Itens dependentes ficam bloqueados até a permissão necessária ser marcada.'}</p>
    <div class="perm-groups">${grupos}</div></div>`;
}
function paginaUsuario(id) {
  if (!id) return paginaPessoa('novo');
  if (ui.userDraftKey !== 'u:' + id) {
    const u = byId(DB.usuarios, id); if (!u) return semAcesso('Usuário não encontrado.');
    ui.userDraft = { ...clone(u), modo: 'perfil' }; ui.userDraftKey = 'u:' + id;
  }
  const u = ui.userDraft;
  return `<div class="crumb"><a class="btn btn-g btn-sm" href="#administracao">${IC.voltar}Voltar para Administração</a></div>
  <div class="page-head"><div><h1>Editar usuário</h1><p class="sub">${esc(u.email)}</p></div></div>
  <form class="panel" id="formUsuario" novalidate><div class="sec"><div class="grid">
    ${fld('u_nome', 'Nome', `<input class="inp" id="u_nome" data-u="nome" value="${esc(u.nome)}" maxlength="80">`, { req: 1 })}
    ${fld('u_email', 'E-mail de acesso', `<input class="inp" id="u_email" value="${esc(u.email)}" disabled>`, { hint: 'Troca de e-mail: Supabase › Authentication › Users.' })}
    <div class="fld"><span class="lbl">Perfil</span><div class="radios">${[['ADM', 'ADM Master'], ['Padrão', 'Usuário com permissões individuais']].map(([v, t]) => `<label><input type="radio" name="u_perfil" value="${v}" ${u.perfil === v ? 'checked' : ''}> ${t}</label>`).join('')}</div></div>
    <div class="fld full"><label class="check"><input type="checkbox" id="u_ativo" ${u.ativo ? 'checked' : ''}> Usuário ativo</label><div class="hint">Desmarcar corta o acesso aos dados imediatamente.</div></div>
  </div></div>${formPermissoes(u)}
  <div class="form-foot"><a class="btn" href="#administracao">Cancelar</a><button type="submit" class="btn btn-p">Salvar usuário</button></div></form>`;
}
function paginaPessoa(id) {
  const key = 'p:' + id;
  if (ui.userDraftKey !== key) {
    const p = id === 'novo' ? { id: null, nome: '', email: '', adm: false, perms: [], observacao: '' } : ADM_CACHE.pessoas.find(x => String(x.id) === String(id));
    if (!p) { carregarAdmin(true); return '<div class="panel empty"><b>Carregando…</b></div>'; }
    ui.userDraft = { modo: 'pessoa', id: p.id, nome: p.nome, email: p.email || '', perfil: p.adm ? 'ADM' : 'Padrão', perms: [...(p.perms || [])], observacao: p.observacao || '', ativo: true }; ui.userDraftKey = key;
  }
  const u = ui.userDraft;
  return `<div class="crumb"><a class="btn btn-g btn-sm" href="#administracao">${IC.voltar}Voltar para Administração</a></div>
  <div class="page-head"><div><h1>${u.id ? 'Pessoa autorizada' : 'Nova pessoa autorizada'}</h1><p class="sub">O acesso só é liberado depois que a pessoa criar a senha pelo convite enviado ao e-mail informado.</p></div></div>
  <form class="panel" id="formUsuario" novalidate><div class="sec"><div class="grid">
    ${fld('u_nome', 'Nome', `<input class="inp" id="u_nome" data-u="nome" value="${esc(u.nome)}" maxlength="80">`, { req: 1 })}
    ${fld('u_email', 'E-mail corporativo real', `<input class="inp" id="u_email" data-u="email" type="email" value="${esc(u.email)}" maxlength="120">`, { hint: 'Não use e-mails provisórios.' })}
    <div class="fld"><span class="lbl">Perfil</span><div class="radios">${[['ADM', 'ADM Master'], ['Padrão', 'Usuário com permissões individuais']].map(([v, t]) => `<label><input type="radio" name="u_perfil" value="${v}" ${u.perfil === v ? 'checked' : ''}> ${t}</label>`).join('')}</div></div>
  </div></div>${formPermissoes(u)}
  <div class="form-foot"><a class="btn" href="#administracao">Cancelar</a><button type="submit" class="btn btn-p">Salvar autorização</button></div></form>`;
}
PAGINAS.pessoa = r => paginaPessoa(r.id);
async function salvarUsuario() {
  const u = ui.userDraft, e = {}; if (!u) return;
  u.nome = (u.nome || '').trim(); u.email = (u.email || '').trim().toLowerCase();
  if (u.nome.length < 2) e.u_nome = 'Informe o nome.';
  if (u.modo === 'pessoa' && u.email && !emailOk(u.email)) e.u_email = 'E-mail inválido.';
  if (u.modo === 'perfil' && (u.perfil !== 'ADM' || !u.ativo) && byId(DB.usuarios, u.id)?.perfil === 'ADM' && DB.usuarios.filter(x => x.id !== u.id && x.perfil === 'ADM' && x.ativo).length === 0) e.u_nome = 'É necessário manter ao menos um ADM Master ativo.';
  if (mostrarErros(e, $('#formUsuario'))) return;
  const perms = u.perfil === 'ADM' ? [] : u.perms.filter(k => PERM_DEPS[k].every(d => u.perms.includes(d)));
  const btn = $('#formUsuario button[type=submit]'); if (btn) btn.disabled = true;
  try {
    if (u.modo === 'perfil') {
      const antes = byId(DB.usuarios, u.id);
      const { error } = await NUVEM.sb.rpc('admin_salvar_perfil', { p: { user_id: u.id, nome: u.nome, adm: u.perfil === 'ADM', ativo: u.ativo, perms, versao: u.versao, descricao: u.perfil === 'ADM' ? 'ADM Master' : 'Permissões individuais' } });
      if (error) throw error;
      let extra = '';
      if (antes && antes.ativo !== u.ativo) { try { await funcaoAdmin(u.ativo ? 'desbloquear' : 'bloquear', { user_id: u.id }); } catch (x) { extra = x.ausente ? ' O acesso aos dados já está cortado; o bloqueio do login depende da função de servidor.' : ' Bloqueio do login não aplicado: ' + x.message; } }
      ui.userDraft = null; ui.userDraftKey = null;
      if (u.id === NUVEM.eu.id) { await verificarServidor(); }
      await carregarAdmin(true); toastAgora('Usuário salvo.' + extra, extra ? 'warn' : ''); ir('administracao');
    } else {
      const { data, error } = await NUVEM.sb.rpc('admin_salvar_pessoa', { p: { id: u.id, nome: u.nome, email: u.email || null, adm: u.perfil === 'ADM', perms, observacao: u.observacao || '' } });
      if (error) throw error;
      ui.userDraft = null; ui.userDraftKey = null; await carregarAdmin(true);
      toastAgora(data.perfil_criado ? 'Autorização salva e perfil ligado à conta existente.' : u.email ? (data.conta_existe ? 'Autorização salva. A conta existe e aguarda confirmação do e-mail.' : 'Autorização salva. Agora envie o convite para a pessoa criar a senha.') : 'Autorização salva (sem e-mail).');
      ir('administracao');
    }
  } catch (x) { if (btn) btn.disabled = false; toastAgora(textoErro(x).txt, 'err'); }
}
Object.assign(acoesClique, {
  'adm-recarregar': () => carregarAdmin(true),
  'adm-vis': () => { if (!ui.userDraft) return; ui.userDraft.perms = [...PERMS_VISUALIZACAO]; const y = window.scrollY; render(); window.scrollTo(0, y); toastAgora('Permissões de visualização aplicadas. Salve para confirmar.'); },
  'adm-convidar': async el => {
    const p = ADM_CACHE.pessoas.find(x => String(x.id) === el.dataset.id); if (!p) return;
    el.disabled = true;
    try { await funcaoAdmin('convidar', { email: p.email, nome: p.nome }); toastAgora(`Convite enviado para ${p.email}.`); await carregarAdmin(true); }
    catch (x) { el.disabled = false; abrirModal({ titulo: 'Convite não enviado', corpo: `<div class="alert alert-${x.ausente ? 'warn' : 'err'}">${esc(x.message)}</div>${x.ausente ? `<p style="margin-top:10px">No painel do Supabase: <b>Authentication › Users › Add user › Send invitation</b>, e-mail <b>${esc(p.email)}</b>. O perfil é ligado automaticamente quando a pessoa aceitar o convite.</p>` : ''}`, rodape: '<button class="btn btn-p" data-a="modal-fechar">Entendi</button>' }); }
  },
});
/* ---- src/95_nuvem.js ---- */
/* ===================== v8.0 · Supabase: autenticação, carga, gravação e concorrência ===================== */
/* O navegador guarda somente a sessão de login (Supabase Auth). Os dados operacionais são lidos do banco a cada
   acesso (respeitando as permissões RLS do usuário) e mantidos apenas na memória da página enquanto ela estiver aberta.
   Cada gravação envia somente os registros alterados, numa única transação no servidor (tudo ou nada), com controle de
   versão: se outra pessoa alterou o mesmo registro, a gravação é recusada e o usuário é avisado. */
const USUARIO_VAZIO = { id: '', nome: '', email: '', perfil: 'Padrão', ativo: false, perms: [] };
const NUVEM = {
  sb: null, cfg: window.MAST_CONFIG || {}, eu: null, pronto: false, token: '',
  snap: {}, fila: [], gravando: false, ultimaCarga: null, avisoExterno: null,
  toastsCiclo: [], flushAgendado: false, promessaCiclo: null, ids: {}, falhas: 0, timer: null, estado: 'ok',
};
/* Coleção no aplicativo → tabela no banco */
const COLECOES = [
  ['clientes', 'clientes'], ['unidades', 'unidades'], ['operadoras', 'operadoras'], ['contratos', 'contratos'],
  ['profissionais', 'profissionais'], ['categorias', 'categorias'], ['tiposAcao', 'tipos_acao'], ['acoes', 'acoes'],
  ['comAprovacoes', 'comite_aprovacoes'], ['comites', 'comites'], /* aprovações antes: o comitê adicional é validado contra a aprovação na mesma transação */ ['sinObrig', 'sin_obrigacoes'], ['sinAcion', 'sin_acionamentos'],
  ['csatOrigens', 'csat_origens'], ['csatLotes', 'csat_lotes'], ['csatRespostas', 'csat_respostas'],
  ['comCsat.origens', 'com_csat_origens'], ['comCsat.lotes', 'com_csat_lotes'], ['comCsat.respostas', 'com_csat_respostas'],
  ['cronoLotes', 'crono_lotes'], ['renovRevisoes', 'renov_revisoes'], ['planosAcoes', 'planos_acoes'],
  ['indRevisoes', 'ind_revisoes'], ['indJust', 'ind_justificativas'],
];
const PREFIXO_SEM_ID = { renovRevisoes: 'RR-', indRevisoes: 'IR-', indJust: 'IJ-', sinAcion: 'AC-', cronoLotes: 'CR-', csatLotes: 'LT-', csatOrigens: 'OR-' };
const CONFIG_RAIZ = ['csatMeta', 'csatMapaEmpresas', 'analises'];
const FIN_KEYS = ['semCustoCliente', 'valorCobrado', 'houveGasto', 'despesas'];
const SEQS = { seqAcao: 'acao', seqComite: 'comite', seqSin: 'sin', seqAprov: 'aprovacao' };
const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
function setPath(o, p, v) { const ks = p.split('.'); let a = o; ks.slice(0, -1).forEach(k => { if (!a[k]) a[k] = {}; a = a[k]; }); a[ks[ks.length - 1]] = v; }
const novoIdLocal = pre => pre + (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2)).replace(/-/g, '').slice(0, 12);

function estruturaVazia() {
  const d = { versao: 9, usuarios: [], config: {}, comCsat: { origens: [], lotes: [], respostas: [] }, csatMeta: 4.75, csatMapaEmpresas: {}, analises: {} };
  COLECOES.forEach(([c]) => { if (!c.includes('.')) d[c] = []; });
  Object.entries(SEQS).forEach(([prop, nome]) => Object.defineProperty(d, prop, {
    configurable: true, enumerable: false,
    get() { return NUVEM.ids[nome]?.atual || 0; },
    set() { proximoId(nome); },
  }));
  return d;
}

/* ----- Identificadores sequenciais (AS-, CM-, SN-, CA-) reservados no servidor ----- */
async function reservarIds(nome, qtd) {
  const { data, error } = await NUVEM.sb.rpc('reservar_ids', { p_nome: nome, p_qtd: qtd });
  if (error) throw error;
  const b = NUVEM.ids[nome] || (NUVEM.ids[nome] = { atual: 0, fila: [] });
  for (let n = data - qtd + 1; n <= data; n++) b.fila.push(n);
}
function reservarIdsSincrono(nome, qtd) {
  /* Último recurso, quando uma operação em lote consome todos os números reservados: chamada síncrona curta. */
  const x = new XMLHttpRequest();
  x.open('POST', NUVEM.cfg.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/reservar_ids', false);
  x.setRequestHeader('Content-Type', 'application/json'); x.setRequestHeader('apikey', NUVEM.cfg.supabaseChave);
  x.setRequestHeader('Authorization', 'Bearer ' + NUVEM.token);
  x.send(JSON.stringify({ p_nome: nome, p_qtd: qtd }));
  if (x.status !== 200) throw new Error('Não foi possível reservar identificadores (' + x.status + ').');
  const fim = JSON.parse(x.responseText), b = NUVEM.ids[nome] || (NUVEM.ids[nome] = { atual: 0, fila: [] });
  for (let n = fim - qtd + 1; n <= fim; n++) b.fila.push(n);
}
function proximoId(nome) {
  const b = NUVEM.ids[nome] || (NUVEM.ids[nome] = { atual: 0, fila: [] });
  if (!b.fila.length) reservarIdsSincrono(nome, 50);
  b.atual = b.fila.shift();
  if (b.fila.length < 5 && !b.pedindo) { b.pedindo = true; reservarIds(nome, 20).catch(() => { }).finally(() => { b.pedindo = false; }); }
}
async function garantirIds(nome, n) { const b = NUVEM.ids[nome]; const falta = n - (b?.fila.length || 0); if (falta > 0) await reservarIds(nome, Math.min(500, falta + 5)); }

/* ----- Carga ----- */
async function lerTabela(t, campos = 'id,dados,versao', ordem = 'id') {
  let out = [], de = 0;
  for (;;) {
    const { data, error } = await NUVEM.sb.from(t).select(campos).order(ordem).range(de, de + 999);
    if (error) throw error;
    out = out.concat(data); if (data.length < 1000) break; de += 1000;
  }
  return out;
}
function mapPerfil(p) { return { id: p.user_id, nome: p.nome, email: p.email, perfil: p.adm ? 'ADM' : 'Padrão', ativo: p.ativo, perms: p.perms || [], desc: p.descricao || '', versao: p.versao, confirmado: p.confirmado, ultimoAcesso: p.ultimo_acesso, bloqueado: p.bloqueado }; }
async function carregarUsuariosAdmin() {
  if (!ehAdm()) { DB.usuarios = [NUVEM.eu]; return; }
  const { data, error } = await NUVEM.sb.rpc('admin_listar_usuarios'); if (error) throw error;
  DB.usuarios = data.map(mapPerfil);
}
async function carregarTudo() {
  const tabelas = COLECOES.map(c => c[1]);
  const [linhas, fin, cfg] = await Promise.all([
    Promise.all(tabelas.map(t => lerTabela(t))),
    pode('valores_ver') ? lerTabela('acoes_financeiro') : Promise.resolve([]),
    lerTabela('configuracoes', 'chave,valor,versao', 'chave'),
  ]);
  const db = estruturaVazia(), snap = {};
  COLECOES.forEach(([c, t], i) => { snap[t] = {}; setPath(db, c, linhas[i].map(r => r.dados)); linhas[i].forEach(r => { snap[t][r.id] = { v: r.versao, j: null }; }); });
  snap.acoes_financeiro = {};
  const finPor = {}; fin.forEach(r => { finPor[r.id] = r.dados; snap.acoes_financeiro[r.id] = { v: r.versao, j: null }; });
  db.acoes.forEach(a => { const f = finPor[a.id]; if (f && a.realizacao) Object.assign(a.realizacao, f); });
  snap.configuracoes = {};
  cfg.forEach(r => { if (r.chave.startsWith('config.')) db.config[r.chave.slice(7)] = r.valor; else db[r.chave] = r.valor; snap.configuracoes[r.chave] = { v: r.versao, j: null }; });
  DB = db; NUVEM.snap = snap;
  await carregarUsuariosAdmin();
  normalizarCarga();
  tirarFoto();
  NUVEM.ultimaCarga = new Date().toISOString(); NUVEM.avisoExterno = null;
}
/* Completa estruturas opcionais (como faziam as migrações da v7.2), sem criar dados. */
function normalizarCarga() {
  DB.config.feriadosExtras = DB.config.feriadosExtras || [];
  DB.config.metas = Object.assign({ csatComite: 4, sinPrazo: 100 }, DB.config.metas || {});
  DB.config.indResp = DB.config.indResp || { csatAcoes: '', csatCom: '', sinPrazo: '' };
  DB.clientes.forEach(ensureCli);
  DB.contratos.forEach(k => { ['modalidadeId', 'fimVigencia', 'renovacao', 'obs'].forEach(x => { if (k[x] === undefined) k[x] = ''; }); if (!k.unidadeIds) k.unidadeIds = []; if (!k.hist) k.hist = []; if (k.produto === undefined) k.produto = ''; });
  DB.acoes.forEach(a => { if (!a.pagamentos) a.pagamentos = []; if (!a.historico) a.historico = []; });
  DB.sinObrig.forEach(o => { if (typeof normalizarBases === 'function') normalizarBases(o); });
}
/* Fotografia do estado do servidor: base para descobrir o que mudou. */
function docDe(t, item) {
  if (t === 'acoes' && item.realizacao) { const r = { ...item.realizacao }; FIN_KEYS.forEach(k => delete r[k]); return { ...item, realizacao: r }; }
  return item;
}
function finDe(a) { if (!a.realizacao) return null; const f = {}; FIN_KEYS.forEach(k => { if (a.realizacao[k] !== undefined) f[k] = a.realizacao[k]; }); return f; }
const finVazio = f => !f || FIN_KEYS.every(k => f[k] == null || (Array.isArray(f[k]) && !f[k].length));
function tirarFoto() {
  COLECOES.forEach(([c, t]) => { (getPath(DB, c) || []).forEach(it => { const s = NUVEM.snap[t][it.id]; if (s) s.j = JSON.stringify(docDe(t, it)); }); });
  if (pode('valores_ver')) DB.acoes.forEach(a => { const s = NUVEM.snap.acoes_financeiro[a.id]; const f = finDe(a); if (s) s.j = JSON.stringify(f);  });
  Object.keys(DB.config).forEach(k => { const s = NUVEM.snap.configuracoes['config.' + k]; if (s) s.j = JSON.stringify(DB.config[k]); });
  CONFIG_RAIZ.forEach(k => { const s = NUVEM.snap.configuracoes[k]; if (s) s.j = JSON.stringify(DB[k]); });
}

/* ----- Diferenças desde a última gravação ----- */
function calcularAlteracoes() {
  const ops = [];
  const reg = (t, id, dados) => {
    const j = JSON.stringify(dados), s = NUVEM.snap[t][id];
    if (s && s.j === j) return;
    if (t === 'acoes_financeiro' && finVazio(dados) && (!s || s.v == null)) return; // nada a gravar
    ops.push({ t, id, dados: JSON.parse(j), ant: s ? { ...s } : null });
    NUVEM.snap[t][id] = { v: s ? s.v : null, j };
  };
  COLECOES.forEach(([c, t]) => {
    const arr = getPath(DB, c) || [], vistos = new Set();
    arr.forEach(it => {
      if (!it.id) it.id = novoIdLocal(PREFIXO_SEM_ID[c] || 'X-');
      if (vistos.has(it.id)) throw new Error(`Identificador repetido em ${c}: ${it.id}`);
      vistos.add(it.id); reg(t, it.id, docDe(t, it));
    });
    Object.keys(NUVEM.snap[t]).forEach(id => { if (!vistos.has(id)) ops.push({ t, id, op: 'excluir' }); });
  });
  if (pode('valores_editar')) DB.acoes.forEach(a => { const f = finDe(a); if (f !== null || NUVEM.snap.acoes_financeiro[a.id]) reg('acoes_financeiro', a.id, f || {}); });
  Object.keys(DB.config).forEach(k => reg('configuracoes', 'config.' + k, DB.config[k]));
  CONFIG_RAIZ.forEach(k => { if (DB[k] !== undefined) reg('configuracoes', k, DB[k]); });
  return ops;
}

/* ----- Gravação ----- */
function salvar() {
  if (!NUVEM.pronto) return;
  let ops;
  try { ops = calcularAlteracoes(); } catch (e) { falhaGravacao(e, []); return; }
  if (!ops.length) return;
  const p = new Promise(res => { NUVEM.fila.push({ ops, res }); });
  NUVEM.promessaCiclo = p;
  processarFila();
  return p;
}
async function processarFila() {
  if (NUVEM.gravando) return;
  NUVEM.gravando = true; indicadorGravacao();
  while (NUVEM.fila.length) {
    const item = NUVEM.fila[0];
    try { await enviarOps(item.ops); NUVEM.fila.shift(); item.res(true); }
    catch (e) {
      const pend = NUVEM.fila.splice(0);
      // desfaz a fotografia otimista das operações não gravadas (na ordem inversa)
      pend.slice().reverse().forEach(x => x.ops.slice().reverse().forEach(o => { if (!o.op) { if (o.ant) NUVEM.snap[o.t][o.id] = o.ant; else delete NUVEM.snap[o.t][o.id]; } }));
      pend.forEach(x => x.res(false));
      NUVEM.gravando = false; indicadorGravacao('erro');
      await falhaGravacao(e, pend);
      return;
    }
  }
  NUVEM.gravando = false; indicadorGravacao('ok');
}
async function enviarOps(ops) {
  // versão lida no momento do envio: registros criados numa gravação anterior já têm a versão confirmada
  const payload = ops.map(o => o.op ? { t: o.t, id: o.id, op: o.op } : { t: o.t, id: o.id, versao: NUVEM.snap[o.t][o.id]?.v ?? null, dados: o.dados });
  // lotes grandes: divididos em partes, aplicadas juntas no servidor (continua tudo ou nada)
  const partes = [], LIM = 700000; let atual = [], tam = 0;
  payload.forEach(p => { const n = JSON.stringify(p).length; if (tam + n > LIM && atual.length) { partes.push(atual); atual = []; tam = 0; } atual.push(p); tam += n; });
  if (atual.length) partes.push(atual);
  const lote = partes.length > 1 ? crypto.randomUUID() : null;
  let resp = null;
  for (let i = 0; i < partes.length; i++) {
    const { data, error } = await NUVEM.sb.rpc('salvar_alteracoes', { ops: partes[i], lote, parte: i + 1, total: partes.length });
    if (error) throw error;
    resp = data;
  }
  (resp?.gravados || []).forEach(g => { const s = NUVEM.snap[g.t]?.[g.id]; if (s) s.v = g.versao; });
}
function textoErro(e) {
  const h = e?.hint || '', m = e?.message || String(e);
  if (/Failed to fetch|NetworkError|Load failed|fetch/i.test(m) && !e?.code) return { tipo: 'rede', txt: 'Sem conexão com o servidor. Nenhuma alteração desta operação foi gravada.' };
  if (h.startsWith('CONFLITO')) return { tipo: 'conflito', txt: m + ' Os dados foram recarregados com a versão mais recente; confira e refaça a alteração.' };
  if (h === 'INATIVO' || /inativo ou não autorizado/i.test(m)) return { tipo: 'inativo', txt: 'Seu acesso foi desativado. Procure um ADM Master.' };
  if (e?.code === '42501') return { tipo: 'permissao', txt: m };
  if (e?.code === 'PGRST301' || /JWT/i.test(m)) return { tipo: 'sessao', txt: 'Sua sessão expirou. Entre novamente.' };
  return { tipo: 'outro', txt: m };
}
async function falhaGravacao(e, pend) {
  const x = textoErro(e);
  console.error('[Mast] Falha ao gravar', e);
  if (x.tipo === 'inativo' || x.tipo === 'sessao') return encerrarSessao(x.txt);
  if (x.tipo === 'rede') {
    abrirModal({ titulo: 'Alteração não gravada', corpo: `<div class="alert alert-err"><b>${esc(x.txt)}</b></div><p style="margin-top:10px">Você pode tentar de novo agora (a alteração continua na tela) ou descartar e recarregar os dados do servidor.</p>`,
      rodape: '<button class="btn" data-a="nv-descartar">Descartar e recarregar</button><button class="btn btn-p" data-a="nv-tentar">Tentar novamente</button>' });
    return;
  }
  try { await carregarTudo(); } catch (e2) { console.error(e2); }
  render();
  abrirModal({ titulo: x.tipo === 'conflito' ? 'Registro alterado por outra pessoa' : 'Alteração não gravada', corpo: `<div class="alert alert-err"><b>${esc(x.txt)}</b></div>${x.tipo !== 'conflito' ? '<p style="margin-top:10px">Nada desta operação foi gravado. A tela mostra os dados atuais do servidor.</p>' : ''}`,
    rodape: '<button class="btn btn-p" data-a="modal-fechar">Entendi</button>' });
}
/* Mensagens de sucesso só aparecem depois que o servidor confirma a gravação. */
function toast(msg, tipo = '') {
  if (tipo === 'err' || tipo === 'warn' || !NUVEM.pronto) return toastAgora(msg, tipo);
  NUVEM.toastsCiclo.push([msg, tipo]);
  if (!NUVEM.flushAgendado) { NUVEM.flushAgendado = true; queueMicrotask(descarregarToasts); }
}
function descarregarToasts() {
  NUVEM.flushAgendado = false;
  const ts = NUVEM.toastsCiclo.splice(0), p = NUVEM.promessaCiclo; NUVEM.promessaCiclo = null;
  if (!p) { ts.forEach(t => toastAgora(...t)); return; }
  p.then(ok => { if (ok) ts.forEach(t => toastAgora(...t)); });
}
function indicadorGravacao(est) {
  if (est) NUVEM.estado = est;
  const el = $('#saveState'); if (!el) return;
  const pend = NUVEM.gravando || NUVEM.fila.length;
  el.className = 'save-state ' + (pend ? 'sv-pend' : NUVEM.estado === 'erro' ? 'sv-err' : 'sv-ok');
  el.textContent = pend ? 'Salvando…' : NUVEM.estado === 'erro' ? 'Falha ao salvar' : 'Dados salvos no servidor';
  el.title = NUVEM.ultimaCarga ? 'Dados carregados em ' + fmtDataHora(NUVEM.ultimaCarga) : '';
}
window.addEventListener('beforeunload', ev => { if (NUVEM.gravando || NUVEM.fila.length) { ev.preventDefault(); ev.returnValue = ''; } });

/* ----- Atualizações feitas por outras pessoas e verificação do acesso ----- */
async function verificarServidor() {
  if (!NUVEM.pronto || document.hidden) return;
  try {
    const { data: p, error } = await NUVEM.sb.from('perfis').select('ativo,adm,perms,nome,versao').eq('user_id', NUVEM.eu.id).maybeSingle();
    if (error) throw error;
    if (!p || !p.ativo) return encerrarSessao('Seu acesso foi desativado por um ADM Master.');
    if (p.versao !== NUVEM.eu.versao) { NUVEM.eu = { ...NUVEM.eu, ...mapPerfil({ ...p, user_id: NUVEM.eu.id, email: NUVEM.eu.email, descricao: NUVEM.eu.desc }) }; render(); toastAgora('Suas permissões foram atualizadas por um ADM Master.'); }
    const { data: ult } = await NUVEM.sb.rpc('ultima_alteracao');
    if (ult && ult > NUVEM.ultimaCarga && !NUVEM.gravando) { NUVEM.avisoExterno = ult; mostrarAvisoExterno(); }
    NUVEM.falhas = 0;
  } catch (e) { if (++NUVEM.falhas === 3) toastAgora('Sem conexão com o servidor. Alterações não poderão ser gravadas até a conexão voltar.', 'err'); }
}
function mostrarAvisoExterno() {
  const el = $('#nvAviso'); if (!el) return;
  el.hidden = !NUVEM.avisoExterno;
  if (NUVEM.avisoExterno) el.innerHTML = `<span>Outra pessoa alterou dados às ${esc(fmtDataHora(NUVEM.avisoExterno).slice(11))}.</span><button class="btn btn-sm" data-a="nv-atualizar">Atualizar agora</button>`;
}
async function atualizarDados() {
  if (NUVEM.gravando || NUVEM.fila.length) return toastAgora('Aguarde a gravação em andamento.', 'warn');
  try { await carregarTudo(); mostrarAvisoExterno(); render(); toastAgora('Dados atualizados.'); }
  catch (e) { toastAgora('Não foi possível atualizar: ' + textoErro(e).txt, 'err'); }
}

/* ----- Autenticação ----- */
function telaAuth(html) { const a = $('#auth'); a.hidden = false; a.innerHTML = `<div class="auth-box"><div class="auth-logo"><b>Mast</b><span>Gestão da Medicina Preventiva</span></div>${html}</div>`; document.body.classList.add('auth-on'); const f = a.querySelector('input'); f && f.focus(); }
function esconderAuth() { const a = $('#auth'); a.hidden = true; a.innerHTML = ''; document.body.classList.remove('auth-on'); }
function telaLogin(msg, tipo) {
  telaAuth(`<h1>Entrar</h1>${msg ? `<div class="alert ${tipo === 'ok' ? 'alert-info' : 'alert-err'}" role="alert">${esc(msg)}</div>` : ''}
    <form id="fLogin" novalidate><div class="fld"><label for="lg_email">E-mail</label><input class="inp" id="lg_email" type="email" autocomplete="username" required></div>
    <div class="fld"><label for="lg_senha">Senha</label><input class="inp" id="lg_senha" type="password" autocomplete="current-password" required></div>
    <button class="btn btn-p" type="submit" id="lg_ok">Entrar</button></form>
    <button class="linkbtn" data-a="auth-esqueci">Esqueci minha senha</button>
    <p class="hint">Acesso exclusivo do time interno da Mast. Contas são criadas pelos administradores.</p>`);
}
function telaEsqueci() {
  telaAuth(`<h1>Recuperar acesso</h1><p class="hint">Informe seu e-mail. Se ele estiver cadastrado, você receberá um link para definir uma nova senha.</p>
    <form id="fEsqueci" novalidate><div class="fld"><label for="rc_email">E-mail</label><input class="inp" id="rc_email" type="email" autocomplete="username" required></div>
    <button class="btn btn-p" type="submit">Enviar link</button></form><button class="linkbtn" data-a="auth-voltar">Voltar para o login</button>`);
}
function telaDefinirSenha(ctx) {
  NUVEM.ctxSenha = ctx;
  telaAuth(`<h1>${ctx.type === 'invite' ? 'Criar sua senha' : 'Definir nova senha'}</h1>${ctx.token_hash ? '<p class="hint">Por segurança, o link só é usado quando você confirma abaixo.</p>' : ''}
    <form id="fSenha" novalidate><div class="fld"><label for="ns_1">Nova senha</label><input class="inp" id="ns_1" type="password" autocomplete="new-password" minlength="8" required></div>
    <div class="fld"><label for="ns_2">Repita a nova senha</label><input class="inp" id="ns_2" type="password" autocomplete="new-password" required></div>
    <p class="hint">Mínimo de 8 caracteres. Use letras, números e símbolos.</p><button class="btn btn-p" type="submit">Salvar senha e entrar</button></form>`);
}
function telaConfigFaltando() {
  telaAuth(`<h1>Sistema não configurado</h1><div class="alert alert-err">O arquivo <b>config.js</b> da pasta publicada ainda não tem o endereço do Supabase e a chave publicável.</div>
    <p class="hint">Siga a etapa “Configurar o config.js” do manual de implantação e publique de novo.</p>`);
}
function msgAuth(e) {
  const m = e?.message || String(e);
  if (/Invalid login credentials/i.test(m)) return 'E-mail ou senha incorretos.';
  if (/Email not confirmed/i.test(m)) return 'E-mail ainda não confirmado. Use o link do convite recebido.';
  if (/rate limit|too many/i.test(m)) return 'Muitas tentativas. Aguarde alguns minutos e tente de novo.';
  if (/expired|invalid/i.test(m)) return 'Link inválido ou expirado. Solicite um novo em “Esqueci minha senha”.';
  if (/Password should be|weak/i.test(m)) return 'Senha fraca: use pelo menos 8 caracteres, com letras e números.';
  if (/fetch/i.test(m)) return 'Sem conexão com o servidor.';
  return m;
}
async function encerrarSessao(msg) {
  NUVEM.pronto = false; clearInterval(NUVEM.timer);
  try { await NUVEM.sb.auth.signOut(); } catch (e) { }
  DB = estruturaVazia(); NUVEM.eu = null; NUVEM.snap = {};
  $('#main').innerHTML = ''; $('#nav').innerHTML = ''; $('#userWrap').innerHTML = ''; fecharModal();
  telaLogin(msg || '', msg ? 'err' : '');
}
async function entrar() {
  telaAuth('<h1>Carregando…</h1><p class="hint">Conferindo seu acesso e carregando os dados do servidor.</p>');
  try {
    const { data: { user }, error } = await NUVEM.sb.auth.getUser();
    if (error || !user) return telaLogin();
    const { data: p, error: e2 } = await NUVEM.sb.from('perfis').select('*').eq('user_id', user.id).maybeSingle();
    if (e2) throw e2;
    if (!p || !p.ativo) { await NUVEM.sb.auth.signOut(); return telaLogin(p ? 'Seu acesso está inativo. Procure um ADM Master.' : 'Esta conta ainda não foi autorizada no sistema. Procure um ADM Master.'); }
    NUVEM.eu = mapPerfil(p); ui.userId = p.user_id;
    await carregarTudo();
    await Promise.all(['acao', 'comite', 'sin', 'aprovacao'].map(n => reservarIds(n, 10)));
    NUVEM.pronto = true; esconderAuth(); indicadorGravacao('ok'); render();
    clearInterval(NUVEM.timer); NUVEM.timer = setInterval(verificarServidor, 60000);
  } catch (e) {
    console.error(e);
    telaLogin('Não foi possível carregar os dados: ' + textoErro(e).txt);
  }
}
async function iniciarNuvem() {
  const c = NUVEM.cfg;
  if (!c.supabaseUrl || !c.supabaseChave || /SEU-PROJETO|COLE-AQUI/i.test(c.supabaseUrl + c.supabaseChave)) return telaConfigFaltando();
  if (!window.supabase?.createClient) return telaAuth('<h1>Falha ao carregar</h1><div class="alert alert-err">A biblioteca do Supabase (vendor/supabase-2.118.0.js) não foi carregada. Confira se a pasta vendor foi publicada.</div>');
  DB = estruturaVazia();
  NUVEM.sb = window.supabase.createClient(c.supabaseUrl, c.supabaseChave, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' } });
  NUVEM.sb.auth.onAuthStateChange((ev, s) => {
    NUVEM.token = s?.access_token || '';
    if (ev === 'PASSWORD_RECOVERY') setTimeout(() => { if (!document.getElementById('fSenha')) telaDefinirSenha({ type: 'recovery', sessao: true }); });
    if (ev === 'SIGNED_OUT' && NUVEM.pronto) setTimeout(() => encerrarSessao('Sessão encerrada.'));
  });
  const qs = new URLSearchParams(location.search);
  // 1) Modelos de e-mail próprios (com SMTP configurado): link ?token_hash=…&type=… só é consumido na confirmação.
  if (qs.get('token_hash') && qs.get('type')) return telaDefinirSenha({ token_hash: qs.get('token_hash'), type: qs.get('type') });
  // 2) Modelos padrão do Supabase ({{ .ConfirmationURL }}): o Supabase valida o link e volta com #access_token=…&type=…
  //    ou, se o link expirou/já foi usado, com #error=…&error_description=…
  const hs = new URLSearchParams(location.hash.replace(/^#/, ''));
  const erroLink = hs.get('error_description') || qs.get('error_description');
  const { data: { session } } = await NUVEM.sb.auth.getSession();
  if (erroLink) {
    history.replaceState(null, '', location.pathname);
    return telaLogin(/expired|invalid/i.test(hs.get('error_code') || erroLink) ? 'O link do e-mail expirou ou já foi usado. Peça um novo convite a um ADM Master ou use “Esqueci minha senha”.' : 'Não foi possível usar o link do e-mail: ' + erroLink, 'err');
  }
  const tipoLink = hs.get('type') || (/type=(recovery|invite)/.exec(location.hash) || [])[1];
  if (session && (tipoLink === 'invite' || tipoLink === 'recovery')) { NUVEM.token = session.access_token; return telaDefinirSenha({ type: tipoLink, sessao: true }); }
  if (!session) return telaLogin();
  NUVEM.token = session.access_token;
  entrar();
}
document.addEventListener('submit', async ev => {
  const f = ev.target;
  if (f.id === 'fLogin') {
    ev.preventDefault(); const em = $('#lg_email').value.trim(), pw = $('#lg_senha').value;
    if (!em || !pw) return toastAgora('Informe e-mail e senha.', 'warn');
    $('#lg_ok').disabled = true;
    const { error } = await NUVEM.sb.auth.signInWithPassword({ email: em, password: pw });
    if (error) return telaLogin(msgAuth(error));
    entrar();
  }
  if (f.id === 'fEsqueci') {
    ev.preventDefault(); const em = $('#rc_email').value.trim(); if (!emailOk(em)) return toastAgora('Informe um e-mail válido.', 'warn');
    const { error } = await NUVEM.sb.auth.resetPasswordForEmail(em, { redirectTo: location.origin + location.pathname });
    if (error && !/rate limit/i.test(error.message)) return telaLogin(msgAuth(error));
    telaLogin(error ? msgAuth(error) : 'Se o e-mail estiver cadastrado, você receberá o link em instantes. Confira também a caixa de spam.', error ? 'err' : 'ok');
  }
  if (f.id === 'fSenha') {
    ev.preventDefault(); const a = $('#ns_1').value, b = $('#ns_2').value;
    if (a.length < 8) return toastAgora('A senha precisa ter pelo menos 8 caracteres.', 'warn');
    if (a !== b) return toastAgora('As senhas não conferem.', 'warn');
    const ctx = NUVEM.ctxSenha || {};
    if (ctx.token_hash) { const { error } = await NUVEM.sb.auth.verifyOtp({ token_hash: ctx.token_hash, type: ctx.type }); if (error) return telaLogin(msgAuth(error)); }
    const { error } = await NUVEM.sb.auth.updateUser({ password: a });
    if (error) return toastAgora(msgAuth(error), 'err');
    history.replaceState(null, '', location.pathname);
    entrar();
  }
});
Object.assign(acoesClique, {
  'auth-esqueci': () => telaEsqueci(), 'auth-voltar': () => telaLogin(),
  'sair': () => encerrarSessao(), 'nv-atualizar': () => atualizarDados(),
  'nv-tentar': () => { fecharModal(); salvar(); }, 'nv-descartar': async () => { fecharModal(); await atualizarDados(); },
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) verificarServidor(); });
/* Ganchos de leitura usados pelos testes automatizados (não expõem dados além do que a tela já mostra). */
window.NUVEM_PRONTO = () => NUVEM.pronto;
window.NUVEM_GRAVANDO = () => NUVEM.gravando || NUVEM.fila.length > 0;
/* ---- src/96_anexos.js ---- */
/* ===================== v8.0 · Anexos e links ===================== */
/* Arquivos ficam no bucket PRIVADO "anexos" do Supabase Storage; o banco guarda só os metadados (nada em base64).
   Download apenas por link temporário assinado (60 s), gerado para quem tem permissão no registro.
   Caminho interno: <entidade>/<id do registro>/<uuid>.<extensão>; o nome original fica só nos metadados.
   Limites: 10 MB por arquivo; tipos aceitos em ANX_TIPOS. Anexo não é apagado: é inativado com motivo (histórico preservado).
   As mesmas regras são verificadas no servidor (RLS de public.anexos e políticas de storage.objects). */
const ANX_MAX = 10 * 1024 * 1024;
const ANX_TIPOS = {
  pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', txt: 'text/plain', csv: 'text/csv',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  msg: 'application/vnd.ms-outlook', eml: 'message/rfc822',
};
const ANX_PERM = {
  cliente: [['cad_consultar'], ['cad_gerenciar']], contrato: [['cad_consultar'], ['cad_gerenciar']],
  acao: [['acoes_acessar'], ['acoes_cadastrar', 'acoes_editar', 'acoes_realizar']], comite: [['com_ver'], ['com_gerenciar', 'com_resultado']],
  sinistralidade: [['sin_ver'], ['sin_gerenciar', 'sin_justificar']],
};
const ANX = { cache: {}, carregando: {}, inativos: {} };
const podeAnexo = (ent, escrita) => ehAdm() || (ANX_PERM[ent]?.[escrita ? 1 : 0] || []).some(k => pode(k));
const fmtTam = n => n >= 1048576 ? (n / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
const nomeSeguro = s => String(s || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 200);
const uuid4 = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = crypto.getRandomValues(new Uint8Array(1))[0] & 15; return (c === 'x' ? r : (r & 3) | 8).toString(16); }));

/* Bloco inserido nas telas de detalhe; o conteúdo é carregado depois do render. */
function blocoAnexos(ent, id, titulo = 'Anexos e links') {
  if (!id || !podeAnexo(ent, false)) return '';
  return `<section class="panel" style="margin-top:16px"><div class="sec-h"><h2>${esc(titulo)}</h2>
    ${podeAnexo(ent, true) ? `<div class="anx-acts"><button class="btn btn-sm" data-a="anx-arquivo" data-e="${ent}" data-id="${esc(id)}">Anexar arquivo</button><button class="btn btn-sm" data-a="anx-link" data-e="${ent}" data-id="${esc(id)}">Adicionar link</button></div>` : ''}</div>
    <div class="anx" data-anx-ent="${ent}" data-anx-id="${esc(id)}"><p class="muted small">Carregando anexos…</p></div>
    <p class="hint">Arquivos de até 10 MB (PDF, imagens, Word, Excel, PowerPoint, texto, CSV, e-mails .msg/.eml). Ficam em armazenamento privado; o download usa link temporário.</p></section>`;
}
async function carregarAnexos(ent, id, forcar) {
  const ch = ent + ':' + id;
  if (ANX.cache[ch] && !forcar) return ANX.cache[ch];
  if (ANX.carregando[ch]) return ANX.carregando[ch];
  ANX.carregando[ch] = (async () => {
    const { data, error } = await NUVEM.sb.from('anexos').select('id,entidade,entidade_id,tipo,nome,descricao,url,caminho,mime,tamanho,ativo,motivo_inativacao,criado_em,criado_por_nome,inativado_em')
      .eq('entidade', ent).eq('entidade_id', id).order('criado_em');
    delete ANX.carregando[ch];
    if (error) throw error;
    ANX.cache[ch] = data; return data;
  })();
  return ANX.carregando[ch];
}
function htmlAnexos(ent, id, L) {
  const ch = ent + ':' + id, w = podeAnexo(ent, true), ativos = L.filter(a => a.ativo), inat = L.filter(a => !a.ativo);
  const item = a => `<li><span class="badge ${a.tipo === 'link' ? 'st-info' : 'st-agendada'} nodot">${a.tipo === 'link' ? 'Link' : (a.caminho.split('.').pop() || '').toUpperCase()}</span>
    <div class="grow"><b>${esc(a.nome)}</b>${a.descricao ? ` — ${esc(a.descricao)}` : ''}<div class="l2">${a.tamanho ? fmtTam(a.tamanho) + ' · ' : ''}${esc(a.criado_por_nome || '')} · ${fmtDataHora(a.criado_em)}${!a.ativo ? ` · inativado em ${fmtDataHora(a.inativado_em)}: ${esc(a.motivo_inativacao || '')}` : ''}</div></div>
    ${a.ativo ? `<button class="btn btn-sm" data-a="anx-abrir" data-anx="${a.id}" data-ch="${esc(ch)}">${a.tipo === 'link' ? 'Abrir link' : 'Baixar'}</button>${w ? `<button class="btn btn-sm btn-g" data-a="anx-inativar" data-anx="${a.id}" data-ch="${esc(ch)}">Inativar</button>` : ''}` : ''}</li>`;
  return `${ativos.length ? `<ul class="anx-l">${ativos.map(item).join('')}</ul>` : '<p class="muted small">Nenhum anexo ou link.</p>'}
    ${inat.length ? `<details ${ANX.inativos[ch] ? 'open' : ''} data-anx-inat="${esc(ch)}"><summary class="small">Inativados (${inat.length})</summary><ul class="anx-l">${inat.map(item).join('')}</ul></details>` : ''}`;
}
function montarAnexos() {
  if (!NUVEM.pronto) return;
  $$('[data-anx-ent]').forEach(el => {
    const ent = el.dataset.anxEnt, id = el.dataset.anxId, ch = ent + ':' + id;
    const pinta = L => { if (el.isConnected) el.innerHTML = htmlAnexos(ent, id, L); };
    if (ANX.cache[ch]) return pinta(ANX.cache[ch]);
    carregarAnexos(ent, id).then(pinta).catch(e => { if (el.isConnected) el.innerHTML = `<div class="alert alert-err">Não foi possível carregar os anexos: ${esc(textoErro(e).txt)}</div>`; });
  });
}
render = (orig => function () { const r = orig.apply(this, arguments); try { montarAnexos(); } catch (e) { console.error(e); } return r; })(render);
const anxAtualizar = async ch => { const [ent, ...r] = ch.split(':'); await carregarAnexos(ent, r.join(':'), true); montarAnexos(); };

function escolherArquivo(ent, id) {
  const inp = document.createElement('input'); inp.type = 'file';
  inp.accept = Object.keys(ANX_TIPOS).map(x => '.' + x).join(',');
  inp.addEventListener('change', () => { const f = inp.files[0]; if (f) modalArquivo(ent, id, f); });
  inp.click();
}
function validarArquivo(f) {
  const ext = (f.name.split('.').pop() || '').toLowerCase();
  if (!ANX_TIPOS[ext]) return { erro: `Tipo de arquivo não aceito (.${esc(ext)}). Aceitos: ${Object.keys(ANX_TIPOS).join(', ')}.` };
  if (!f.size) return { erro: 'Arquivo vazio.' };
  if (f.size > ANX_MAX) return { erro: `Arquivo de ${fmtTam(f.size)}: o limite é 10 MB.` };
  return { ext, mime: ANX_TIPOS[ext] };
}
function modalArquivo(ent, id, f) {
  const v = validarArquivo(f);
  if (v.erro) return abrirModal({ titulo: 'Arquivo não aceito', corpo: `<div class="alert alert-err">${v.erro}</div>`, rodape: '<button class="btn" data-a="modal-fechar">Fechar</button>' });
  modalForm('Anexar arquivo', `<p class="full"><b>${esc(f.name)}</b> · ${fmtTam(f.size)}</p>
    ${fld('ax_nome', 'Nome exibido', `<input class="inp" id="ax_nome" maxlength="200" value="${esc(nomeSeguro(f.name))}">`, { req: 1, cls: 'full' })}
    ${fld('ax_desc', 'Descrição', '<input class="inp" id="ax_desc" maxlength="300">', { cls: 'full' })}`, () => {
    const nome = nomeSeguro(mv('ax_nome')); if (!nome) { mostrarErros({ ax_nome: 'Informe o nome.' }, $('#modalRoot')); return false; }
    enviarArquivo(ent, id, f, v, nome, mv('ax_desc')); return false;
  });
}
async function enviarArquivo(ent, id, f, v, nome, descricao) {
  const bt = $('#modalRoot [data-a="m-salvar"]'); if (bt) { bt.disabled = true; bt.textContent = 'Enviando…'; }
  const caminho = `${ent}/${id}/${uuid4()}.${v.ext}`, sb = NUVEM.sb;
  try {
    const up = await sb.storage.from('anexos').upload(caminho, f, { contentType: v.mime, upsert: false, cacheControl: '3600' });
    if (up.error) throw up.error;
    const ins = await sb.from('anexos').insert({ entidade: ent, entidade_id: id, tipo: 'arquivo', nome, descricao, caminho, mime: v.mime, tamanho: f.size });
    if (ins.error) { await sb.storage.from('anexos').remove([caminho]).catch(() => {}); throw ins.error; } // envio interrompido: remove o arquivo sem metadados
    fecharModal(); await anxAtualizar(ent + ':' + id); toastAgora('Arquivo anexado.');
  } catch (e) {
    if (bt) { bt.disabled = false; bt.textContent = 'Salvar'; }
    const m = /exceeded|too large|413/i.test(e.message || '') ? 'Arquivo acima do limite de 10 MB.' : /mime|type/i.test(e.message || '') ? 'Tipo de arquivo não aceito pelo armazenamento.' : textoErro(e).txt;
    const box = $('#modalRoot .grid'); if (box) { $('#anxErro')?.remove(); box.insertAdjacentHTML('afterbegin', `<div class="alert alert-err full" id="anxErro">Arquivo não anexado: ${esc(m)}</div>`); }
  }
}
function modalLink(ent, id) {
  modalForm('Adicionar link', fld('al_url', 'Endereço (https://)', '<input class="inp" id="al_url" type="url" maxlength="1000" placeholder="https://">', { req: 1, cls: 'full' }) +
    fld('al_nome', 'Nome exibido', '<input class="inp" id="al_nome" maxlength="200">', { req: 1, cls: 'full' }) + fld('al_desc', 'Descrição', '<input class="inp" id="al_desc" maxlength="300">', { cls: 'full' }), () => {
    const url = mv('al_url'), nome = nomeSeguro(mv('al_nome')), e = {};
    let ok = false; try { const u = new URL(url); ok = u.protocol === 'https:'; } catch (_) {}
    if (!ok) e.al_url = 'Informe um endereço completo começando por https://'; if (!nome) e.al_nome = 'Informe o nome.';
    if (mostrarErros(e, $('#modalRoot'))) return false;
    (async () => {
      const { error } = await NUVEM.sb.from('anexos').insert({ entidade: ent, entidade_id: id, tipo: 'link', nome, descricao: mv('al_desc'), url });
      if (error) { const box = $('#modalRoot .grid'); $('#anxErro')?.remove(); box?.insertAdjacentHTML('afterbegin', `<div class="alert alert-err full" id="anxErro">Link não gravado: ${esc(textoErro(error).txt)}</div>`); return; }
      fecharModal(); await anxAtualizar(ent + ':' + id); toastAgora('Link adicionado.');
    })();
    return false;
  });
}
async function abrirAnexo(ch, aid) {
  const a = (ANX.cache[ch] || []).find(x => x.id === aid); if (!a) return;
  if (a.tipo === 'link') { const w = window.open(a.url, '_blank', 'noopener,noreferrer'); if (w) w.opener = null; return; }
  const { data, error } = await NUVEM.sb.storage.from('anexos').createSignedUrl(a.caminho, 60, { download: a.nome });
  if (error) return toastAgora('Não foi possível gerar o link de download: ' + textoErro(error).txt, 'err');
  const l = document.createElement('a'); l.href = data.signedUrl; l.rel = 'noopener'; document.body.appendChild(l); l.click(); l.remove();
}
function inativarAnexo(ch, aid) {
  const a = (ANX.cache[ch] || []).find(x => x.id === aid); if (!a) return;
  modalMotivo(`Inativar “${esc(a.nome)}”`, 'Motivo da inativação', 'Inativar', async m => {
    const { error } = await NUVEM.sb.from('anexos').update({ ativo: false, motivo_inativacao: m }).eq('id', aid);
    if (error) return toastAgora('Anexo não inativado: ' + textoErro(error).txt, 'err');
    fecharModal(); await anxAtualizar(ch); toastAgora('Anexo inativado. O arquivo deixa de poder ser baixado e fica no histórico.');
  });
}
Object.assign(acoesClique, {
  'anx-arquivo': el => escolherArquivo(el.dataset.e, el.dataset.id),
  'anx-link': el => modalLink(el.dataset.e, el.dataset.id),
  'anx-abrir': el => abrirAnexo(el.dataset.ch, el.dataset.anx),
  'anx-inativar': el => inativarAnexo(el.dataset.ch, el.dataset.anx),
});
document.addEventListener('toggle', e => { const d = e.target; if (d.dataset?.anxInat) ANX.inativos[d.dataset.anxInat] = d.open; }, true);

/* Inserção nas telas de detalhe: cliente/contratos, ação, comitê e obrigação de sinistralidade. */
paginaAcao = (o => id => { const h = o(id); return id && DB.acoes.some(a => a.id === id) ? h + blocoAnexos('acao', id) : h; })(paginaAcao);
detalheCliente = (o => id => {
  const h = o(id), c = cli(id); if (!c) return h;
  const ks = contratosCli(id);
  return h + blocoAnexos('cliente', id, 'Anexos e links do cliente') + ks.map(k => blocoAnexos('contrato', k.id, `Anexos do contrato · ${nomeContrato(k)}`)).join('');
})(detalheCliente);
(() => {
  const pc = PAGINAS.comite; PAGINAS.comite = r => pc(r) + (comite(r.id) ? blocoAnexos('comite', r.id) : '');
  const ps = PAGINAS.sinobrig; PAGINAS.sinobrig = r => ps(r) + (sinO(r.id) ? blocoAnexos('sinistralidade', r.id) : '');
})();
/* ---- src/97_importacao.js ---- */
/* ===================== v8.0 · Importação de contratos (carteira) ===================== */
/* Complementa a importação de clientes/unidades já existente (6_cad.js). Ordem recomendada: 1) clientes e unidades; 2) contratos.
   Prévia com validação, detecção de duplicidade (no arquivo e no cadastro) e decisão explícita por linha. Reimportar o mesmo
   arquivo não duplica nada: contratos já cadastrados aparecem como duplicidade e, por padrão, são ignorados. */
const IMPK_COLS = [
  ['cliente', 'Cliente', 32], ['operadora', 'Operadora', 22], ['produto', 'Produto (Saúde ou Odonto)', 16], ['numero', 'Contrato ou apólice', 18],
  ['modalidade', 'Modalidade contratual', 22], ['inicio', 'Início da vigência', 14], ['fim', 'Fim da vigência', 14], ['renovacao', 'Data de renovação/aniversário', 16],
  ['breakEven', 'Break-even (%)', 12], ['sinistro', 'Participa da sinistralidade mensal (Sim/Não)', 22], ['baseAberta', 'Operadora disponibiliza base aberta (Sim/Não; Saúde)', 24],
  ['unidades', 'Unidades abrangidas (separadas por ;)', 30], ['obs', 'Observações', 30],
];
function baixarModeloContratos() {
  const ws = criarAba(IMPK_COLS.map(([, t, w]) => ({ t, w })), []);
  const inst = criarAba([{ t: 'Instruções', w: 120 }], [
    ['Preencha uma linha por contrato na aba “Contratos”. Importe antes os clientes e unidades (modelo de clientes).'],
    ['Cliente: nome exatamente como cadastrado no sistema. Operadora: se não existir, será criada (aparece como aviso na prévia).'],
    ['Produto: Saúde ou Odonto (obrigatório).'],
    ['Participa da sinistralidade mensal: Sim ou Não (obrigatório). Somente contratos com Sim geram obrigações mensais.'],
    ['Base aberta: Sim ou Não, obrigatório para Saúde. Para Odonto deixe em branco (Odonto exige apenas a tabela de sinistralidade).'],
    ['Datas no formato dd/mm/aaaa. A data de renovação/aniversário é obrigatória (dia e mês valem para todos os anos).'],
    ['Break-even em percentual (ex.: 75 ou 72,5). Em branco: o Sinistro Linear fica “a revisar”.'],
    ['Um contrato é identificado por cliente + operadora + produto + número. Reimportar não duplica: o que já existe aparece como duplicidade.'],
  ]);
  baixarXlsx('modelo_importacao_contratos.xlsx', [{ nome: 'Contratos', ws }, { nome: 'Instruções', ws: inst }]);
}
function dataImp(v) {
  if (v == null || v === '') return '';
  if (typeof v === 'number' && isFinite(v)) { const p = XLSX.SSF.parse_date_code(v); return p ? `${p.y}-${pad(p.m, 2)}-${pad(p.d, 2)}` : null; }
  const s = String(v).trim(); let m;
  if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) { const d = `${m[3]}-${pad(+m[2], 2)}-${pad(+m[1], 2)}`; return dataValidaTxt(d) ? d : null; }
  if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/))) return dataValidaTxt(s) ? s : null;
  return null;
}
const simNao = v => { const n = norm(String(v ?? '')); return n === 'sim' || n === 's' ? true : n === 'nao' || n === 'n' ? false : n === '' ? null : undefined; };
async function importarContratos(file) {
  if (!file) return;
  if (!xlsxOk()) return toast('Importação indisponível: a biblioteca de planilhas não foi carregada.', 'err');
  let rows;
  try { const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' }); const ws = wb.Sheets['Contratos'] || wb.Sheets[wb.SheetNames[0]]; rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: true, blankrows: false }); }
  catch (e) { return toast('Não foi possível ler o arquivo. Use o modelo de contratos (.xlsx).', 'err'); }
  if (!rows.length) return toast('A planilha está vazia.', 'err');
  const cab = rows[0].map(x => norm(String(x))), idx = IMPK_COLS.map(([, t]) => cab.indexOf(norm(t))), falt = IMPK_COLS.filter((c, i) => idx[i] < 0).map(c => c[1]);
  if (falt.length) return toast('Colunas ausentes: ' + falt.join(', ') + '. Baixe o modelo de contratos e mantenha o cabeçalho.', 'err');
  const linhas = [], vistos = {};
  rows.slice(1).forEach((r, n) => {
    const raw = {}; IMPK_COLS.forEach(([k], i) => { raw[k] = r[idx[i]]; });
    const txt = k => String(raw[k] ?? '').trim();
    if (IMPK_COLS.every(([k]) => !txt(k))) return;
    const l = { linha: n + 2, erros: [], avisos: [], situacao: 'nova', acao: 'importar', d: {} }, E = m => l.erros.push(m), A = m => l.avisos.push(m), d = l.d;
    d.clienteNome = txt('cliente'); d.operadoraNome = txt('operadora'); d.numero = txt('numero'); d.obs = txt('obs').slice(0, 400);
    if (/fict[ií]cio|exemplo/i.test(d.clienteNome)) E('Linha de exemplo: não é importada.');
    const c = DB.clientes.find(x => norm(x.nome) === norm(d.clienteNome));
    if (!d.clienteNome) E('Cliente não informado.'); else if (!c) E(`Cliente “${d.clienteNome}” não encontrado. Importe ou cadastre o cliente antes.`); else d.clienteId = c.id;
    const op = DB.operadoras.find(x => norm(x.nome) === norm(d.operadoraNome));
    if (!d.operadoraNome) E('Operadora não informada.'); else if (!op) A(`Operadora “${d.operadoraNome}” será criada.`); else d.operadoraId = op.id;
    const pn = norm(txt('produto')); d.produto = pn === 'saude' ? 'saude' : pn === 'odonto' ? 'odonto' : '';
    if (!d.produto) E('Produto obrigatório: Saúde ou Odonto.');
    if (!d.numero) E('Contrato ou apólice não informado.');
    const sn = simNao(raw.sinistro); if (sn == null) E('Participação na sinistralidade obrigatória: Sim ou Não.'); else if (sn === undefined) E('Participação na sinistralidade: use Sim ou Não.'); else d.sinistro = sn;
    const ba = simNao(raw.baseAberta);
    if (d.produto === 'saude') { if (ba == null) E('Base aberta obrigatória para Saúde: Sim ou Não.'); else if (ba === undefined) E('Base aberta: use Sim ou Não.'); else d.baseAberta = ba; }
    else { if (ba) A('Base aberta ignorada: Odonto exige apenas a tabela de sinistralidade.'); d.baseAberta = null; }
    for (const [k, rot, obrig] of [['inicio', 'Início da vigência', false], ['fim', 'Fim da vigência', false], ['renovacao', 'Data de renovação', true]]) {
      const v = dataImp(raw[k]); if (v === null) E(`${rot}: data inválida (use dd/mm/aaaa).`); else if (!v && obrig) E(`${rot} obrigatória.`); else d[k] = v;
    }
    if (d.inicio && d.fim && d.fim < d.inicio) E('Fim da vigência anterior ao início.');
    const bv = txt('breakEven'); if (bv) { const b = typeof raw.breakEven === 'number' ? raw.breakEven : parseValor(bv); if (isNaN(b) || b <= 0 || b > 200) E('Break-even inválido.'); else d.breakEven = b; } else d.breakEven = null;
    const md = txt('modalidade'); if (md) { const m = modalidadesContr().find(x => norm(x.nome) === norm(md)); if (m) d.modalidadeId = m.id; else A(`Modalidade “${md}” não cadastrada: ficará em observações.`), d.obs = [d.obs, 'Modalidade: ' + md].filter(Boolean).join(' · '); }
    d.unidadeIds = []; const us = txt('unidades'); if (us && c) us.split(';').map(x => x.trim()).filter(Boolean).forEach(nm => { const u = DB.unidades.find(x => x.clienteId === c.id && norm(x.nome) === norm(nm)); if (u) d.unidadeIds.push(u.id); else A(`Unidade “${nm}” não encontrada neste cliente: ignorada.`); });
    const chave = [norm(d.clienteNome), norm(d.operadoraNome), d.produto, norm(d.numero)].join('|');
    if (!l.erros.length) {
      if (vistos[chave]) E(`Contrato repetido na linha ${vistos[chave]}.`); else vistos[chave] = l.linha;
      const ex = d.clienteId && d.operadoraId && DB.contratos.find(k => k.clienteId === d.clienteId && k.operadoraId === d.operadoraId && k.produto === d.produto && norm(k.numero) === norm(d.numero));
      if (ex) {
        l.situacao = 'duplicada'; l.acao = 'ignorar'; l.existe = ex.id;
        const dif = [['sinistro', 'participação'], ['baseAberta', 'base aberta'], ['renovacao', 'renovação'], ['breakEven', 'break-even'], ['inicio', 'início', 'inicioVigencia'], ['fim', 'fim', 'fimVigencia']]
          .filter(([k, , ck]) => String(ex[ck || k] ?? '') !== String(d[k] ?? '')).map(x => x[1]);
        A(`Contrato já cadastrado: ${nomeContrato(ex)}.${dif.length ? ' Diferenças: ' + dif.join(', ') + '.' : ' Sem diferenças.'}`);
      }
    }
    if (l.erros.length) { l.situacao = 'erro'; l.acao = 'ignorar'; }
    linhas.push(l);
  });
  if (!linhas.length) return toast('Nenhuma linha preenchida abaixo do cabeçalho.', 'err');
  ui.impContratos = { arquivo: file.name, linhas }; ui.cadTab = 'clientes'; render();
}
function previaContratos() {
  const I = ui.impContratos, L = I.linhas, n = s => L.filter(l => l.situacao === s).length, aplicar = L.filter(l => l.acao !== 'ignorar').length;
  const sit = l => l.situacao === 'erro' ? '<span class="badge" style="background:var(--err-bg);color:var(--err)">Erro</span>' : l.situacao === 'duplicada' ? '<span class="badge st-pendente">Duplicidade</span>' : '<span class="badge st-realizada">Novo</span>';
  const sn = v => v === true ? 'Sim' : v === false ? 'Não' : '—';
  return `<div class="panel"><div class="sec"><div class="sec-h"><h2>Prévia da importação de contratos</h2><span class="hint">${esc(I.arquivo)}</span></div>
    <p>${L.length} linhas lidas: <b>${n('nova')}</b> novos, <b>${n('duplicada')}</b> já cadastrados e <b>${n('erro')}</b> com erro.</p>
    <p class="hint">Linhas com erro não são importadas. Para contratos já cadastrados, escolha se o cadastro deve ser atualizado (as mudanças ficam no histórico do contrato); por padrão, a linha é ignorada. Obrigações de sinistralidade já geradas não são recalculadas.</p></div>
    <div class="tbl-wrap"><table class="tbl"><thead><tr><th class="num">Linha</th><th>Situação</th><th>Cliente / contrato</th><th>Produto</th><th>Sinistralidade</th><th>Base aberta</th><th>Renovação</th><th>Mensagens</th><th>O que fazer</th></tr></thead><tbody>
    ${L.map((l, i) => `<tr><td class="num">${l.linha}</td><td>${sit(l)}</td><td><b>${esc(l.d.clienteNome || '—')}</b><div class="l2">${esc(l.d.operadoraNome || '—')} · ${esc(l.d.numero || '—')}</div></td>
      <td>${l.d.produto ? PRODUTOS[l.d.produto] : '—'}</td><td>${sn(l.d.sinistro)}</td><td>${l.d.produto === 'odonto' ? '<span class="muted">não se aplica</span>' : sn(l.d.baseAberta)}</td><td>${l.d.renovacao ? fmtData(l.d.renovacao) : '—'}</td>
      <td class="small">${l.erros.map(m => `<div style="color:var(--err)">${esc(m)}</div>`).join('')}${l.avisos.map(m => `<div style="color:var(--warn)">${esc(m)}</div>`).join('')}${!l.erros.length && !l.avisos.length ? '<span class="muted">—</span>' : ''}</td>
      <td>${l.situacao === 'duplicada' ? `<select class="inp" style="height:30px;width:210px" data-impk="${i}" aria-label="Decisão para a linha ${l.linha}">${opts([['ignorar', 'Ignorar linha'], ['atualizar', 'Atualizar contrato existente']], l.acao, null)}</select>` : l.situacao === 'erro' ? '<span class="muted">Não será importada</span>' : 'Incluir'}</td></tr>`).join('')}
    </tbody></table></div>
    <div class="form-foot"><button class="btn" data-a="impk-cancelar">Cancelar importação</button><button class="btn btn-p" data-a="impk-confirmar" ${aplicar ? '' : 'disabled'}>Importar ${aplicar} ${aplicar === 1 ? 'linha' : 'linhas'}</button></div></div>`;
}
function confirmarContratos() {
  const em = new Date().toISOString(), por = usr().nome, I = ui.impContratos; let novos = 0, atual = 0, ops = 0, seq = 0;
  const opDe = d => { if (d.operadoraId) return d.operadoraId; let o = DB.operadoras.find(x => norm(x.nome) === norm(d.operadoraNome)); if (!o) { o = { id: 'o' + Date.now().toString(36) + (seq++), nome: d.operadoraNome, ativo: true }; DB.operadoras.push(o); ops++; } return o.id; };
  I.linhas.filter(l => l.acao !== 'ignorar' && l.situacao !== 'erro').forEach(l => {
    const d = l.d, dados = { produto: d.produto, sinistro: d.sinistro, baseAberta: d.baseAberta, numero: d.numero, inicioVigencia: d.inicio || '', fimVigencia: d.fim || '', renovacao: d.renovacao, breakEven: d.breakEven };
    if (d.modalidadeId) dados.modalidadeId = d.modalidadeId; if (d.unidadeIds.length) dados.unidadeIds = d.unidadeIds; if (d.obs) dados.obs = d.obs;
    if (l.situacao === 'duplicada' && l.acao === 'atualizar') {
      const k = contr(l.existe); if (!k) return;
      const mud = Object.keys(dados).filter(x => JSON.stringify(k[x] ?? null) !== JSON.stringify(dados[x] ?? null));
      if (!mud.length) return;
      k.hist = k.hist || []; k.hist.push({ em, por, texto: `Atualizado pela importação ${I.arquivo}: ${mud.map(x => `${x}: ${k[x] ?? '—'} → ${dados[x] ?? '—'}`).join('; ')}.` });
      Object.assign(k, dados); atual++; return;
    }
    const c = cli(d.clienteId), nk = { id: 'k' + Date.now().toString(36) + (seq++), clienteId: c.id, operadoraId: opDe(d), unidadeIds: [], modalidadeId: '', obs: '', ativo: true, ...dados, hist: [{ em, por, texto: `Contrato incluído pela importação ${I.arquivo}.` }] };
    DB.contratos.push(nk); histCli(c, 'Contrato', `Incluído pela importação: ${nomeContrato(nk)}.`); if (!c.contratoRefId && nk.produto === 'saude') c.contratoRefId = nk.id;
    novos++;
  });
  salvar(); ui.impContratos = null;
  toast(`Importação concluída: ${novos} contrato(s) incluído(s), ${atual} atualizado(s)${ops ? `, ${ops} operadora(s) criada(s)` : ''}.`); render();
}
Object.assign(acoesClique, {
  'modelo-contratos': () => baixarModeloContratos(),
  'importar-contratos': () => { if (!xlsxOk()) return toast('Importação indisponível: a biblioteca de planilhas não foi carregada.', 'err'); const f = $('#impKFile'); f.value = ''; f.click(); },
  'impk-cancelar': () => { ui.impContratos = null; render(); },
  'impk-confirmar': () => confirmarContratos(),
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'impKFile') importarContratos(t.files[0]);
  if (t.dataset?.impk != null && ui.impContratos) { ui.impContratos.linhas[+t.dataset.impk].acao = t.value; const y = window.scrollY; render(); window.scrollTo(0, y); }
});
/* ---- src/98_agenda.js ---- */
/* ===================== v8.0 · Agenda Microsoft 365/Outlook — PREPARAÇÃO (desativada) ===================== */
/* Nada é enviado nesta versão: não há credencial Microsoft, convite, notificação nem lembrete por e-mail.
   Fica pronta a interface que a futura integração (função de servidor) deverá implementar:
   - evento vinculado a uma ação ou comitê (tabela public.agenda_eventos, um evento ativo por registro);
   - responsáveis e apresentadores, início/fim, fuso America/Sao_Paulo, local/link;
   - id externo do Outlook e estado de sincronização (nao_sincronizado, pendente, sincronizado, atualizacao_pendente, cancelamento_pendente, cancelado, erro);
   - atualização e cancelamento; prevenção de duplicidade (índices únicos por registro e por id externo);
   - lembretes 7 e 1 dias antes como configuração futura (config.integracoes.outlook.lembretesDias).
   A tela mostra apenas a prévia somente leitura; não existe botão que finja sincronizar. */
const FUSO_AGENDA = 'America/Sao_Paulo';
const IntegracaoAgenda = {
  ativa: false, /* fixa nesta versão: ligar exige a futura função de servidor com credenciais Microsoft */
  provedor: 'microsoft365',
  lembretesDias() { return DB?.config?.integracoes?.outlook?.lembretesDias || [7, 1]; },
  /* Monta o evento a partir do registro; retorna null quando faltam data ou horário. */
  montarEvento(entidade, r) {
    if (!r || !r.data) return null;
    const ini = r.inicio || '', fim = r.fim || '';
    if (!ini || !fim) return null;
    const pessoa = nome => ({ nome: String(nome || '').trim(), email: '' });
    let titulo, resp = [], apres = [], local = r.endereco || '', link = r.link || '';
    if (entidade === 'acao') {
      titulo = `${tipoA(r.tipoAcaoId)?.nome || 'Ação de Saúde'} · ${cli(r.clienteId)?.nome || ''}`;
      resp = (r.profissionais || []).map(id => prof(id)).filter(Boolean).map(p => ({ nome: p.nome, email: p.email || '' }));
    } else {
      titulo = `Comitê de Saúde · ${cli(r.clienteId)?.nome || ''}`;
      resp = String(r.responsavel || '').split(/[;,]/).map(pessoa).filter(p => p.nome);
      apres = String(r.apresentadores || '').split(/[;,]/).map(pessoa).filter(p => p.nome);
    }
    return { entidade, entidade_id: r.id, titulo, inicio: `${r.data}T${ini}:00-03:00`, termino: `${r.data}T${fim}:00-03:00`, fuso: FUSO_AGENDA,
      local, link_reuniao: link, responsaveis: resp, apresentadores: apres, convidados: [], provedor: this.provedor,
      id_externo: null, estado_sincronizacao: 'nao_sincronizado', lembretes_dias: this.lembretesDias() };
  },
  async criar() { throw new Error('Integração com o Outlook desativada nesta versão.'); },
  async atualizar() { throw new Error('Integração com o Outlook desativada nesta versão.'); },
  async cancelar() { throw new Error('Integração com o Outlook desativada nesta versão.'); },
};
function blocoAgenda(entidade, r) {
  if (!r) return '';
  const ev = IntegracaoAgenda.montarEvento(entidade, r), pess = L => L.length ? L.map(p => esc(p.nome)).join(', ') : '<span class="muted">—</span>';
  return `<section class="panel" style="margin-top:16px"><details><summary><b>Agenda Outlook</b> <span class="badge st-cancelada nodot">Integração desativada</span></summary>
    <p class="hint" style="margin:8px 0">Preparação para a futura integração com o Microsoft 365. Nenhum convite, notificação ou lembrete é enviado nesta versão.</p>
    ${ev ? `<dl class="kv"><div><dt>Título</dt><dd>${esc(ev.titulo)}</dd></div><div><dt>Início e fim</dt><dd>${fmtData(r.data)} · ${esc(r.inicio)} às ${esc(r.fim)} (${FUSO_AGENDA})</dd></div>
      <div><dt>Responsáveis</dt><dd>${pess(ev.responsaveis)}</dd></div>${entidade === 'comite' ? `<div><dt>Apresentadores</dt><dd>${pess(ev.apresentadores)}</dd></div>` : ''}
      <div><dt>Local / link</dt><dd>${esc(ev.local || ev.link_reuniao || '') || '<span class="muted">—</span>'}</dd></div><div><dt>Situação da sincronização</dt><dd>Não sincronizado (integração desativada)</dd></div>
      <div><dt>Lembretes previstos</dt><dd>${ev.lembretes_dias.join(' e ')} dias antes (configuração futura, desativada)</dd></div></dl>`
      : '<p class="muted small">Sem data e horários de início e fim: não haveria evento para enviar.</p>'}</details></section>`;
}
paginaAcao = (o => id => { const h = o(id), a = id && DB.acoes.find(x => x.id === id); return a && pode('acoes_acessar') ? h + blocoAgenda('acao', a) : h; })(paginaAcao);
(() => { const pc = PAGINAS.comite; PAGINAS.comite = r => { const h = pc(r), cm = comite(r.id); return cm ? h + blocoAgenda('comite', cm) : h; }; })();
/* ---- src/99_init.js ---- */
/* ===================== Início ===================== */
/* v8.0: a página só mostra dados depois do login e da carga a partir do Supabase. */
iniciarNuvem();
