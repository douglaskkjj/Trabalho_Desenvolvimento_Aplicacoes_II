// day_of_week: 0 = domingo ... 6 = sábado (mesma numeração do Date.getDay() do JavaScript)
export const DAY_NAMES = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

export const resources = {
  empresas: {
    title: 'Empresas', singular: 'Empresa', feminine: true, endpoint: '/company', description: 'Empresas parceiras e solicitantes',
    fields: [
      { name: 'corporate_name', label: 'Razão social', required: true },
      { name: 'trade_name', label: 'Nome fantasia' },
      { name: 'cnpj', label: 'CNPJ' },
      { name: 'phone', label: 'Telefone' },
    ], columns: ['id', 'corporate_name', 'trade_name', 'cnpj', 'phone'],
  },
  espacos: {
    title: 'Espaços', singular: 'Espaço', endpoint: '/spaces', description: 'Salas e locais disponíveis para reserva',
    fields: [
      { name: 'name', label: 'Nome', required: true },
      { name: 'type', label: 'Tipo', type: 'select', options: [{ value: 'COWORKING', label: 'Coworking' }, { value: 'LAB', label: 'Laboratório' }, { value: 'MEETING_ROOM', label: 'Sala de reunião' }], required: true },
      { name: 'capacity', label: 'Capacidade', type: 'number', required: true, min: 0 },
      { name: 'description', label: 'Descrição', type: 'textarea', required: true },
      { name: 'is_active', label: 'Ativo', type: 'boolean', required: true },
    ], columns: ['id', 'name', 'type', 'capacity', 'is_active'],
  },
  disponibilidades: {
    title: 'Disponibilidades', singular: 'Disponibilidade', feminine: true, endpoint: '/disponibilidades', description: 'Horários semanais de funcionamento dos espaços',
    fields: [
      { name: 'space_id', label: 'ID do espaço', type: 'number', required: true, min: 1 },
      { name: 'day_of_week', label: 'Dia da semana', type: 'select', options: DAY_NAMES.map((label, i) => ({ value: String(i), label })), required: true },
      { name: 'start_time', label: 'Horário inicial', type: 'time', required: true },
      { name: 'end_time', label: 'Horário final', type: 'time', required: true },
      { name: 'is_external_allowed', label: 'Permite público externo', type: 'boolean', required: true },
    ], columns: ['id', 'space_id', 'day_of_week', 'start_time', 'end_time', 'is_external_allowed'],
  },
  reservas: {
    title: 'Reservas', singular: 'Reserva', feminine: true, endpoint: '/bookings', description: 'Solicitações e reservas dos espaços',
    fields: [
      { name: 'space_id', label: 'ID do espaço', type: 'number', required: true, min: 1 },
      // adminOnly: só o admin vê o campo; para o cliente, o CrudPage preenche com o ID de quem está logado
      { name: 'user_id', label: 'ID do usuário', type: 'number', required: true, min: 1, adminOnly: true },
      { name: 'start_datetime', label: 'Data e hora de início', type: 'datetime-local', required: true },
      { name: 'end_datetime', label: 'Data e hora de término', type: 'datetime-local', required: true },
      { name: 'status', label: 'Status', type: 'select', options: [{value:'PENDING',label:'Pendente'},{value:'APPROVED',label:'Aprovada'},{value:'REJECTED',label:'Rejeitada'},{value:'CANCELLED',label:'Cancelada', }], editOnly: true },
      { name: 'rejection_reason', label: 'Motivo da rejeição', type: 'textarea', editOnly: true },
    ], columns: ['id', 'space_id', 'user_id', 'start_datetime', 'end_datetime', 'status'],
  },
  usuarios: {
    title: 'Usuários', singular: 'Usuário', endpoint: '/users', description: 'Usuários internos e clientes do sistema',
    fields: [
      { name: 'name', label: 'Nome', required: true },
      { name: 'email', label: 'E-mail', type: 'email', required: true },
      { name: 'password', label: 'Senha', type: 'password', required: true, createOnly: true },
      { name: 'role', label: 'Perfil', type: 'select', options: [{value:'ADMIN',label:'Administrador'},{value:'CLIENT',label:'Cliente'}], required: true },
      { name: 'cpf_cnpj', label: 'CPF/CNPJ' },
      { name: 'company_id', label: 'ID da empresa', type: 'number', min: 1 },
    ], columns: ['id', 'name', 'email', 'role', 'cpf_cnpj', 'company_id'],
  },
};

// Colunas que guardam o ID de outro cadastro. Na tela, o número é trocado pelo nome:
// o CrudPage busca a lista do endpoint e monta um mapa { id: nome } para cada coluna.
export const LOOKUPS = {
  space_id: { endpoint: '/spaces', label: (espaco) => espaco.name },
  user_id: { endpoint: '/users', label: (usuario) => usuario.name },
  company_id: { endpoint: '/company', label: (empresa) => empresa.trade_name || empresa.corporate_name },
};

export function unwrapList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.dados)) return data.dados;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.usuarios)) return data.usuarios;
  if (Array.isArray(data?.empresas)) return data.empresas;
  if (Array.isArray(data?.reservas)) return data.reservas;
  if (Array.isArray(data?.disponibilidades)) return data.disponibilidades;
  if (Array.isArray(data?.spaces)) return data.spaces;
  return data && typeof data === 'object' ? [data] : [];
}
// Usuário logado, salvo no localStorage pela tela de login
export function getStoredUser() {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem('gestao_usuario') || '{}') || {};
  } catch {
    return {};
  }
}

// Cliente só enxerga as próprias reservas; o admin enxerga todas.
// Obs.: o filtro é só na tela — a API continua devolvendo todas as reservas.
export function onlyVisibleTo(resourceKey, list, user) {
  if (resourceKey !== 'reservas' || user?.role === 'ADMIN') return list;
  return list.filter((item) => {
    const donoId = item.user_id ?? item.usuario_id ?? item.userId;
    return Number(donoId) === Number(user?.id);
  });
}

export function formatValue(value, key) {
  if (key === 'day_of_week' && DAY_NAMES[value]) return DAY_NAMES[value];
  if (typeof value === 'boolean') return value ? 'Sim' : 'Não';
  if (value === null || value === undefined || value === '') return '—';
  
  // Verifica se é realmente uma data no formato ISO (ex: 2026-11-26T14:30...)
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    const date = new Date(value);
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleString('pt-BR');
    }
  }

  return String(value);
}

// Igual ao formatValue, mas troca IDs de outros cadastros pelo nome (ver LOOKUPS).
// Se o nome não for encontrado (registro apagado, API fora do ar), mostra o próprio ID.
export function displayValue(value, key, names = {}) {
  const name = names[key]?.[value];
  return name || formatValue(value, key);
}

// Concordância de gênero nos textos ("Novo Espaço" / "Nova Reserva")
export function genderWords(config) {
  return config.feminine
    ? { novo: 'Nova', artigo: 'da', atualizado: 'atualizada', cadastrado: 'cadastrada' }
    : { novo: 'Novo', artigo: 'do', atualizado: 'atualizado', cadastrado: 'cadastrado' };
}

// A API guarda as datas em UTC (ISO). O <input type="datetime-local"> trabalha
// no horário local do navegador e sem fuso, então é preciso converter nos dois sentidos.
// Sem isso, cada edição de reserva deslocava o horário em +3h (fuso de Brasília).
export function toDateTimeLocal(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromDateTimeLocal(value) {
  // "AAAA-MM-DDTHH:mm" sem fuso é interpretado como horário local pelo navegador
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toISOString();
}

export function columnLabel(key) {
  const labels = {
    id: 'ID',
    corporate_name: 'Razão social',
    trade_name: 'Nome fantasia',
    cnpj: 'CNPJ',
    phone: 'Telefone',
    name: 'Nome',
    type: 'Tipo',
    capacity: 'Capacidade',
    description: 'Descrição',
    is_active: 'Ativo',
    space_id: 'Espaço',
    day_of_week: 'Dia da semana',
    start_time: 'Início',
    end_time: 'Término',
    is_external_allowed: 'Externo permitido',
    user_id: 'Usuário',
    start_datetime: 'Início',
    end_datetime: 'Término',
    status: 'Status',
    rejection_reason: 'Motivo',
    email: 'E-mail',
    role: 'Perfil',
    cpf_cnpj: 'CPF/CNPJ',
    company_id: 'Empresa',
    created_at: 'Criado em'
  };
  return labels[key] || key.replaceAll('_', ' ');
}
