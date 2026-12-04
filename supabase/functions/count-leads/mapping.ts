// Tradução do formulário do Veross Scraper para o input do actor
// pipelinelabs/lead-scraper-apollo-zoominfo-lusha-ppe (kVYdvNOefemtiDXO5)

export const ACTOR_ID = "kVYdvNOefemtiDXO5";

const strip = (s: string) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const split = (v: unknown) => String(v ?? "").split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);
const uniq = (a: string[]) => [...new Set(a)];
const titleCase = (s: string) => s.split(/\s+/).map((w) => w ? w[0].toUpperCase() + w.slice(1) : w).join(" ");

// Estados do Brasil (nome com acento) — aceita nome ou UF
const STATES: Record<string, string> = {
  "acre": "Acre", "ac": "Acre", "alagoas": "Alagoas", "al": "Alagoas", "amapa": "Amapá", "ap": "Amapá",
  "amazonas": "Amazonas", "am": "Amazonas", "bahia": "Bahia", "ba": "Bahia", "ceara": "Ceará", "ce": "Ceará",
  "distrito federal": "Distrito Federal", "df": "Distrito Federal", "brasilia": "Distrito Federal",
  "espirito santo": "Espírito Santo", "es": "Espírito Santo", "goias": "Goiás", "go": "Goiás",
  "maranhao": "Maranhão", "ma": "Maranhão", "mato grosso": "Mato Grosso", "mt": "Mato Grosso",
  "mato grosso do sul": "Mato Grosso Do Sul", "ms": "Mato Grosso Do Sul", "minas gerais": "Minas Gerais", "mg": "Minas Gerais",
  "para": "Pará", "pa": "Pará", "paraiba": "Paraíba", "pb": "Paraíba", "parana": "Paraná", "pr": "Paraná",
  "pernambuco": "Pernambuco", "pe": "Pernambuco", "piaui": "Piauí", "pi": "Piauí",
  "rio de janeiro": "Rio De Janeiro", "rj": "Rio De Janeiro", "rio grande do norte": "Rio Grande Do Norte", "rn": "Rio Grande Do Norte",
  "rio grande do sul": "Rio Grande Do Sul", "rs": "Rio Grande Do Sul", "rondonia": "Rondônia", "ro": "Rondônia",
  "roraima": "Roraima", "rr": "Roraima", "santa catarina": "Santa Catarina", "sc": "Santa Catarina",
  "sao paulo": "São Paulo", "sp": "São Paulo", "sergipe": "Sergipe", "se": "Sergipe", "tocantins": "Tocantins", "to": "Tocantins",
};
const COUNTRY_WORDS = new Set(["brasil", "brazil", "br"]);

// Área / função → opções do actor
const FUNCTIONS: [RegExp, string][] = [
  [/\b(vendas?|comercial|sales|pre-?vendas?|inside sales)\b/, "sales"],
  [/\bmarketing|growth|comunicacao\b/, "marketing"],
  [/\b(financ|contab|controladoria|tesouraria|fiscal)/, "finance"],
  [/\b(operac|logistica|supply|compras|suprimentos|producao)/, "operations"],
  [/\b(rh|recursos humanos|pessoas|gente|people|talent|recrutamento)/, "human_resources"],
  [/\b(ti|tecnologia|technology|infraestrutura|sistemas|dados|data)\b/, "information_technology"],
  [/\b(engenharia|engineering|desenvolvimento de software|software)\b/, "engineering"],
  [/\b(novos negocios|desenvolvimento de negocios|business development|parcerias|expansao)/, "business_development"],
  [/\b(suporte|atendimento|sucesso do cliente|customer success|cs|sac)\b/, "support"],
  [/\b(educacao|ensino|treinamento|pedagog)/, "education"],
  [/\b(consultoria|consulting)\b/, "consulting"],
];

// Setor (texto livre em PT/EN) → indústrias do actor
const INDUSTRIES: [RegExp, string[]][] = [
  [/\bsaas|software|aplicativo|app\b/, ["Computer Software"]],
  [/\btecnologia|tech|\bti\b|informatica|sistemas/, ["Information Technology & Services", "Computer Software"]],
  [/internet|e-?commerce|marketplace|digital/, ["Internet"]],
  [/seguranca da informacao|ciberseguranca|cyber/, ["Computer & Network Security"]],
  [/telecom|telefonia|operadora/, ["Telecommunications"]],
  [/industria|fabrica|manufatura|metalurg|metal/, ["Machinery", "Mechanical or Industrial Engineering", "Industrial Automation"]],
  [/automacao/, ["Industrial Automation"]],
  [/quimic/, ["Chemicals"]],
  [/plastic|embalag/, ["Chemicals"]],
  [/mineracao|mineradora|siderurg/, ["Mining & Metals"]],
  [/petroleo|oleo e gas|energia|eletric/, ["Oil & Energy", "Utilities"]],
  [/renovave|solar|eolica|sustentab|meio ambiente|ambiental/, ["Renewables & Environment", "Environmental Services"]],
  [/agro|agricult|pecuari|agronegocio/, ["Agriculture"]],
  [/aliment|bebida|food/, ["Food & Beverages", "Food Production"]],
  [/restaurante|bar\b|gastronom/, ["Restaurants"]],
  [/vinho|destilad|cervej/, ["Wine & Spirits"]],
  [/varejo|loja|retail/, ["Retail"]],
  [/atacad|distribuidor|wholesale/, ["Wholesale"]],
  [/logistic|transport|frete|armazen|supply/, ["Logistics & Supply Chain", "Transportation/Trucking/Railroad", "Warehousing"]],
  [/automotiv|automove|veicul|concessionaria|autopecas/, ["Automotive"]],
  [/aviacao|aereo|aerea|aeroespacial/, ["Airlines/Aviation", "Aviation & Aerospace"]],
  [/construcao|construtora|obras|engenharia civil/, ["Construction", "Civil Engineering"]],
  [/materiais de construcao|material de construcao/, ["Building Materials"]],
  [/arquitetura|urbanismo/, ["Architecture & Planning"]],
  [/imobiliar|imoveis|real estate|incorporadora/, ["Real Estate", "Commercial Real Estate"]],
  [/moveis|mobiliario/, ["Furniture"]],
  [/saude|hospital|clinica|medic/, ["Hospital & Health Care", "Medical Practice"]],
  [/odonto|dentist/, ["Medical Practice"]],
  [/farmac|laboratorio farmaceutico/, ["Pharmaceuticals"]],
  [/equipamentos medicos|dispositivos medicos|medical device/, ["Medical Devices"]],
  [/biotec/, ["Biotechnology"]],
  [/bem-?estar|fitness|academia de ginastica|estetica/, ["Health, Wellness & Fitness"]],
  [/saude mental|psicolog/, ["Mental Health Care"]],
  [/banco|bancari/, ["Banking"]],
  [/financ|fintech|credito|pagamento/, ["Financial Services"]],
  [/seguro|seguradora|corretora de seguros/, ["Insurance"]],
  [/investimento|gestora|asset/, ["Investment Management"]],
  [/venture|private equity/, ["Venture Capital & Private Equity"]],
  [/consorcio/, ["Financial Services"]],
  [/contabil|contabilidade|auditoria/, ["Accounting"]],
  [/juridic|advocacia|advogad|escritorio de advocacia/, ["Law Practice", "Legal Services"]],
  [/consultoria|consulting/, ["Management Consulting"]],
  [/marketing|publicidade|propaganda|agencia/, ["Marketing & Advertising"]],
  [/relacoes publicas|comunicacao/, ["Public Relations & Communications"]],
  [/pesquisa de mercado/, ["Market Research"]],
  [/design\b|design grafico/, ["Design", "Graphic Design"]],
  [/eventos/, ["Events Services"]],
  [/educacao|ensino|escola|faculdade|universidade/, ["Education Management", "Higher Education"]],
  [/e-?learning|ead|edtech|cursos online/, ["E-Learning"]],
  [/treinamento|coaching|capacitacao/, ["Professional Training & Coaching"]],
  [/rh\b|recursos humanos|recrutamento|staffing|terceirizacao de mao/, ["Staffing & Recruiting", "Human Resources"]],
  [/terceirizacao|outsourcing|bpo/, ["Outsourcing/Offshoring"]],
  [/hotel|hotelaria|pousada/, ["Hospitality"]],
  [/turismo|viagem|viagens/, ["Leisure, Travel & Tourism"]],
  [/esporte|lazer/, ["Recreation & Sports"]],
  [/entretenimento|cinema|musica/, ["Entertainment"]],
  [/midia|jornal|revista|editora/, ["Online Media", "Publishing", "Broadcast Media"]],
  [/moda|vestuario|confeccao|textil/, ["Apparel & Fashion"]],
  [/joias|luxo/, ["Luxury Goods & Jewelry"]],
  [/bens de consumo|consumo/, ["Consumer Goods"]],
  [/eletronic/, ["Consumer Electronics", "Electrical/Electronic Manufacturing"]],
  [/servicos ao consumidor/, ["Consumer Services"]],
  [/seguranca patrimonial|vigilancia/, ["Security & Investigations"]],
  [/governo|publico|prefeitura/, ["Government Administration"]],
  [/ong|terceiro setor|sem fins lucrativos/, ["Non-Profit Organization Management"]],
  [/fotografia/, ["Photography"]],
  [/games|jogos/, ["Computer Games"]],
];
const INDUSTRY_SET = new Set(["Accounting","Agriculture","Airlines/Aviation","Animation","Apparel & Fashion","Architecture & Planning","Automotive","Aviation & Aerospace","Banking","Biotechnology","Broadcast Media","Building Materials","Capital Markets","Chemicals","Civil Engineering","Commercial Real Estate","Computer & Network Security","Computer Games","Computer Hardware","Computer Networking","Computer Software","Construction","Consumer Electronics","Consumer Goods","Consumer Services","Defense & Space","Design","E-Learning","Education Management","Electrical/Electronic Manufacturing","Entertainment","Environmental Services","Events Services","Financial Services","Food & Beverages","Food Production","Furniture","Government Administration","Graphic Design","Health, Wellness & Fitness","Higher Education","Hospital & Health Care","Hospitality","Human Resources","Industrial Automation","Information Services","Information Technology & Services","Insurance","Internet","Investment Banking","Investment Management","Law Practice","Legal Services","Leisure, Travel & Tourism","Logistics & Supply Chain","Luxury Goods & Jewelry","Machinery","Management Consulting","Market Research","Marketing & Advertising","Mechanical or Industrial Engineering","Media Production","Medical Devices","Medical Practice","Mental Health Care","Mining & Metals","Non-Profit Organization Management","Oil & Energy","Online Media","Outsourcing/Offshoring","Pharmaceuticals","Photography","Professional Training & Coaching","Public Relations & Communications","Publishing","Real Estate","Recreation & Sports","Renewables & Environment","Research","Restaurants","Retail","Security & Investigations","Semiconductors","Staffing & Recruiting","Telecommunications","Transportation/Trucking/Railroad","Utilities","Venture Capital & Private Equity","Warehousing","Wholesale","Wine & Spirits","Wireless","Writing & Editing"]);


// Expansão de cargos: feminino/masculino, variações comuns e equivalentes em inglês
const TITLE_GROUPS: string[][] = [
  ["Proprietário", "Proprietária", "Dono", "Dona", "Owner", "Business Owner", "Proprietor", "Co-Owner", "Empresário", "Empresária"],
  ["Sócio", "Sócia", "Partner", "Managing Partner", "Founding Partner"],
  ["Sócio-diretor", "Sócia-diretora", "Partner-Director"],
  ["Sócio-administrador", "Sócia-administradora"],
  ["Sócio-gerente", "Sócia-gerente"],
  ["Sócio Fundador", "Sócia Fundadora", "Founding Partner"],
  ["Sócio Proprietário", "Sócia Proprietária", "Owner"],
  ["Fundador", "Fundadora", "Founder", "Cofundador", "Cofundadora", "Co-Founder"],
  ["CEO", "Chief Executive Officer", "Diretor Executivo", "Diretora Executiva", "Executive Director"],
  ["Diretor Geral", "Diretora Geral", "General Manager"],
  ["Diretor", "Diretora", "Director"],
  ["Diretor Comercial", "Diretora Comercial", "Commercial Director"],
  ["Diretor de Vendas", "Diretora de Vendas", "Sales Director"],
  ["Diretor de Marketing", "Diretora de Marketing", "Marketing Director"],
  ["Gerente Comercial", "Commercial Manager"],
  ["Gerente de Vendas", "Sales Manager"],
  ["Gerente de Marketing", "Marketing Manager"],
  ["Coordenador Comercial", "Coordenadora Comercial"],
  ["Coordenador de Vendas", "Coordenadora de Vendas", "Sales Coordinator"],
  ["Coordenador de Marketing", "Coordenadora de Marketing", "Marketing Coordinator"],
  ["Head de Vendas", "Head of Sales", "Head Comercial"],
  ["Head de Marketing", "Head of Marketing"],
  ["CFO", "Chief Financial Officer", "Diretor Financeiro", "Diretora Financeira", "Finance Director"],
  ["CTO", "Chief Technology Officer", "Diretor de Tecnologia", "Diretora de Tecnologia"],
  ["COO", "Chief Operating Officer", "Diretor de Operações", "Diretora de Operações"],
  ["CMO", "Chief Marketing Officer"],
  ["CRO", "Chief Revenue Officer"],
  ["Gerente de Compras", "Purchasing Manager", "Procurement Manager"],
  ["Diretor de RH", "Diretora de RH", "HR Director", "Diretor de Recursos Humanos", "Diretora de Recursos Humanos"],
  ["Gerente de RH", "HR Manager"],
];
const TITLE_INDEX = new Map<string, string[]>();
for (const g of TITLE_GROUPS) for (const t of g) {
  const k = strip(t);
  TITLE_INDEX.set(k, uniq([...(TITLE_INDEX.get(k) || []), ...g]));
}
// Gênero: troca a forma masculina/feminina palavra a palavra (Diretor ↔ Diretora, Sócio ↔ Sócia, Gerente fica igual)
function genderVariant(t: string) {
  return t.split(/(\s+|-)/).map((w) => {
    if (/^[A-ZÀ-Ú]{2,4}$/.test(w)) return w;
    if (/or$/i.test(w)) return w + "a";
    if (/ora$/i.test(w)) return w.slice(0, -1);
    if (/o$/i.test(w) && w.length > 2 && !/^(de|do|no)$/i.test(w)) return w.slice(0, -1) + "a";
    if (/a$/i.test(w) && w.length > 2 && !/^(de|da|na|para|vendas)$/i.test(w) && /(ria|cia|ora|ira|na|da)$/i.test(w)) return w.slice(0, -1) + "o";
    return w;
  }).join("");
}
// Cargo digitado em inglês fica exatamente como está (não vira "Diretor"/"Diretora" genérico)
const EN_TITLE = /\b(owner|partner|founder|director|manager|officer|chief|proprietor|coordinator|executive|head of|president|vp)\b/i;
function expandTitles(v: unknown) {
  const out: string[] = [];
  for (const raw of split(v)) {
    const t = raw.trim();
    out.push(t);
    if (EN_TITLE.test(t)) continue;
    const g = TITLE_INDEX.get(strip(t));
    if (g) out.push(...g);
    else { const gv = genderVariant(t); if (gv !== t) out.push(gv); }
  }
  const seen = new Set<string>();
  return out.filter((t) => { const k = strip(t); if (seen.has(k)) return false; seen.add(k); return true; });
}

const SIZE_BUCKETS: [string, number, number][] = [
  ["1-10", 1, 10], ["11-50", 11, 50], ["51-200", 51, 200], ["201-500", 201, 500],
  ["501-1000", 501, 1000], ["1001-5000", 1001, 5000], ["5001-10000", 5001, 10000], ["10001+", 10001, Infinity],
];

function mapLocations(v: unknown) {
  const states: string[] = [], cities: string[] = [];
  for (const raw of split(v)) {
    const k = strip(raw).replace(/^(estado d[eoa]s?|cidade d[eoa]|state of)\s+/, "");
    if (COUNTRY_WORDS.has(k)) continue;
    const st = STATES[k];
    if (st) { states.push(`State Of ${st}`, st); }     // a base usa as duas grafias
    else cities.push(titleCase(raw.trim()));
  }
  return { states: uniq(states), cities: uniq(cities) };
}

const COMMA_INDUSTRIES = [...INDUSTRY_SET].filter((i) => i.includes(","));
function mapIndustries(v: unknown) {
  const industries: string[] = [], keywords: string[] = [];
  let text = String(v ?? "");
  // nomes oficiais que contêm vírgula (ex.: "Health, Wellness & Fitness") são lidos antes de separar por vírgula
  for (const ci of COMMA_INDUSTRIES) {
    const re = new RegExp(ci.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    if (re.test(text)) { industries.push(ci); text = text.replace(re, ""); }
  }
  for (const raw of split(text)) {
    const exact = [...INDUSTRY_SET].find((i) => strip(i) === strip(raw));
    if (exact) { industries.push(exact); continue; }
    const k = strip(raw);
    const hits = INDUSTRIES.filter(([re]) => re.test(k)).flatMap(([, list]) => list).filter((i) => INDUSTRY_SET.has(i));
    if (hits.length) industries.push(...hits); else keywords.push(raw);
  }
  return { industries: uniq(industries), keywords: uniq(keywords) };
}

function mapFunctions(v: unknown) {
  const out: string[] = [], unknown: string[] = [];
  for (const raw of split(v)) {
    const k = strip(raw);
    const hit = FUNCTIONS.find(([re]) => re.test(k));
    if (hit) out.push(hit[1]); else unknown.push(raw);
  }
  return { functions: uniq(out), unknown };
}

function mapSizes(v: unknown) {
  const ranges: [number, number][] = [];
  for (const raw of split(v)) {
    const k = strip(raw).replace(/\./g, "");
    const nums = (k.match(/\d+/g) || []).map(Number);
    if (!nums.length) continue;
    if (/\+|mais de|acima de|ou mais/.test(k)) ranges.push([nums[0], Infinity]);
    else if (/ate|menos de/.test(k)) ranges.push([1, nums[0]]);
    else if (nums.length >= 2) ranges.push([Math.min(nums[0], nums[1]), Math.max(nums[0], nums[1])]);
    else ranges.push([nums[0], nums[0]]);
  }
  const buckets = SIZE_BUCKETS.filter(([, lo, hi]) => ranges.some(([a, b]) => a <= hi && b >= lo)).map(([n]) => n);
  return uniq(buckets);
}

export function toActorInput(form: Record<string, unknown>, opts: { countOnly?: boolean } = {}) {
  const notes: string[] = [];
  const input: Record<string, unknown> = {
    totalResults: Math.max(1, parseInt(String(form.qty ?? 400)) || 400),
    countOnly: !!opts.countOnly,
    includeTitleVariants: false, // a expansão de cargos já é feita aqui (expandTitles)
    roleMatchMode: "all",
    companyMatchMode: "all",
    companyNameMatchMode: "broad",
    companyKeywordMode: "broad",
    personLocationCountryIncludes: ["Brazil"],
  };
  const set = (k: string, v: unknown[]) => { if (v.length) input[k] = v; };

  set("personTitleIncludes", expandTitles(form.currentRole));
  set("personTitleExcludes", expandTitles(form.excludeRole));

  const fn = mapFunctions(form.functionArea);
  set("functionIncludes", fn.functions);
  if (fn.unknown.length) notes.push(`Área não reconhecida: ${fn.unknown.join(", ")}`);

  set("companyNameIncludes", split(form.includeCompany));
  set("companyNameExcludes", split(form.excludeCompany));

  const loc = mapLocations(form.location);
  set("personLocationStateIncludes", loc.states);
  set("personLocationCityIncludes", loc.cities);
  const xloc = mapLocations(form.excludeLocation);
  set("personLocationStateExcludes", xloc.states);
  set("personLocationCityExcludes", xloc.cities);

  const ind = mapIndustries(form.sector);
  set("companyIndustryIncludes", ind.industries);
  set("companyKeywordIncludes", ind.keywords);
  const xind = mapIndustries(form.excludeSector);
  set("companyIndustryExcludes", xind.industries);
  set("companyKeywordExcludes", xind.keywords);

  set("companySizeIncludes", mapSizes(form.employees));

  if (form.emailVerified === "sim" || form.emailVerified === true) {
    input.hasEmail = true;
    input.emailStatusIncludes = ["verified"];
  }
  if (split(form.prevRole).length) notes.push("Cargo anterior não é suportado por esta fonte e foi ignorado.");
  if (loc.cities.length && loc.states.length) notes.push("Localidade: cidades e estados combinados (cidade dentro do estado).");
  return { input, notes };
}
