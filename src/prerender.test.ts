import { describe, expect, it } from 'vitest'
import index from '../index.html?raw'
import robots from '../public/robots.txt?raw'
import sitemap from '../public/sitemap.xml?raw'
import { TOTAL } from './dominio/cuenta'
import { html } from './prerender'

const URL = 'https://parada.estoyenello.app/'

describe('lo que leen los robots', () => {
  it('el HTML lleva el texto de la app y un solo h1', () => {
    expect(index).toContain('<div id="root"><!--entrada--></div>')
    expect(html).toContain('Mantén pulsado')
    expect(html.match(/<h1/g)).toHaveLength(1)
  })

  it('se puede indexar y los datos estructurados son válidos', () => {
    expect(index).not.toContain('noindex')
    expect(index).toContain(`<link rel="canonical" href="${URL}" />`)
    expect(sitemap).toContain(`<loc>${URL}</loc>`)
    expect(robots).toContain(`Sitemap: ${URL}sitemap.xml`)
    const datos = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(index)![1])
    expect(datos['@graph'][0].url).toBe(URL)
  })

  it('la cuenta dura lo que dicen los textos: menos de un minuto', () => {
    expect(TOTAL).toBeLessThan(60)
  })
})
