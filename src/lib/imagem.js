// Reduz a foto antes de guardar. Foto de celular tem vários MB;
// assim ela fica com algumas centenas de KB e continua bonita.
// Isso também vai economizar muito espaço quando usarmos o Supabase.
export async function reduzirImagem(arquivo, maximo = 1400, qualidade = 0.82) {
  const url = URL.createObjectURL(arquivo)
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = reject
      i.src = url
    })
    const escala = Math.min(1, maximo / Math.max(img.width, img.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.width * escala)
    canvas.height = Math.round(img.height * escala)
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', qualidade)
  } finally {
    URL.revokeObjectURL(url)
  }
}
