/**
 * Melhoria 1 — Formatação de preço no padrão brasileiro (R$ 1.234,56)
 *
 * Duas funções:
 *  - formatBRL: usada no onChangeText do campo preço (máscara ao digitar)
 *  - formatBRLFromValue: usada ao carregar um produto existente para edição,
 *    normalizando valores salvos em outros formatos (ex: "10.50" → "R$ 10,50")
 */

/**
 * Formata um stream de dígitos (conforme o usuário digita) em moeda brasileira.
 * Trata todos os dígitos como centavos: "12345" → "R$ 123,45"
 * @param {string} text - texto digitado pelo usuário
 * @returns {string} string formatada em BRL, ex: "R$ 1.234,56"
 */
export function formatBRL(text) {
  // Remove tudo que não for dígito
  const digits = String(text).replace(/\D/g, '');
  if (!digits) return '';

  // Interpreta os dígitos como centavos (últimas 2 casas = centavos)
  const cents = parseInt(digits, 10);
  const intPart = Math.floor(cents / 100);
  const decPart = cents % 100;

  // Adiciona separador de milhar (ponto) na parte inteira
  const intStr = intPart.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `R$ ${intStr},${String(decPart).padStart(2, '0')}`;
}

/**
 * Normaliza um valor de preço já salvo para o formato BRL de exibição.
 * Aceita strings numéricas ("10.50"), já formatadas ("R$ 10,50"), etc.
 * @param {string|number} value - valor salvo no banco
 * @returns {string} string formatada em BRL
 */
export function formatBRLFromValue(value) {
  if (!value) return '';
  const str = String(value).trim();

  // Já está formatado, retorna sem alterar
  if (str.startsWith('R$')) return str;

  // Converte string decimal (ex: "10.50") para número
  const cleaned = str.replace(/[^\d,.]/g, '').replace(',', '.');
  const num = parseFloat(cleaned);
  if (isNaN(num)) return str;

  // Converte para centavos e reutiliza formatBRL
  const cents = Math.round(num * 100);
  return formatBRL(String(cents));
}
