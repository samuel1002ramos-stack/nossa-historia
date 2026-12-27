import test from 'node:test'
import assert from 'node:assert/strict'
import { extrairCodigo } from '../src/lib/codigoConvite.js'

// Um código de convite de verdade: 64 letras e números de 0 a 9 e de a a f.
const CODIGO = 'a3f9'.repeat(16)

const CASOS = [
  // Onde o código tem que ser encontrado
  ['o link sozinho', `https://site.github.io/nossa-historia/#convite=${CODIGO}`, CODIGO],
  ['só o pedaço do link', `#convite=${CODIGO}`, CODIGO],
  ['com letras maiúsculas', `#convite=${CODIGO.toUpperCase()}`, CODIGO],
  ['escrito com & em vez de #', `&convite=${CODIGO}`, CODIGO],
  ['link seguido de ponto final', `#convite=${CODIGO}.`, CODIGO],
  [
    'a mensagem inteira do WhatsApp',
    'Oi, Júlia! 💛\nEste é o seu link pessoal para o nosso álbum de família, o "Nossa História". ' +
      `Toque nele para entrar:\n\nhttps://site.github.io/nossa-historia/#convite=${CODIGO}\n\n` +
      'Este link é só seu, não envie para outras pessoas.',
    CODIGO,
  ],

  // Onde NÃO pode aceitar
  ['código com 63 caracteres', `#convite=${CODIGO.slice(1)}`, null],
  ['código com 65 caracteres', `#convite=${CODIGO}0`, null],
  ['código com uma letra fora de a–f', `#convite=${CODIGO.replace('a', 'g')}`, null],
  ['texto sem link nenhum', 'Oi! Tudo bem?', null],
  ['texto vazio', '', null],
  ['nada copiado (vazio do navegador)', null, null],
  ['nada copiado (indefinido)', undefined, null],
]

for (const [nome, texto, esperado] of CASOS) {
  test(nome, () => {
    assert.equal(extrairCodigo(texto), esperado)
  })
}
