import { defineConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

export default withMermaid(defineConfig({
  lang: 'pt-BR',
  title: 'Hecaton',
  description: 'Documentação para integradores e SDK Java do Hecaton',
  base: '/hecaton/',
  cleanUrls: true,
  ignoreDeadLinks: false,
  srcExclude: ['public/**'],
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: '/hecaton/favicon.svg' }]],
  themeConfig: {
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: 'Buscar', buttonAriaLabel: 'Buscar' },
          modal: {
            noResultsText: 'Nenhum resultado para',
            resetButtonTitle: 'Limpar busca',
            backButtonTitle: 'Fechar busca',
            displayDetails: 'Mostrar detalhes',
            footer: {
              selectText: 'Selecionar',
              selectKeyAriaLabel: 'Enter',
              navigateText: 'Navegar',
              navigateUpKeyAriaLabel: 'Seta para cima',
              navigateDownKeyAriaLabel: 'Seta para baixo',
              closeText: 'Fechar',
              closeKeyAriaLabel: 'Esc',
            },
          },
        },
      },
    },
    sidebar: [
      { text: 'Como funciona', link: '/como-funciona' },
      { text: 'Segurança', link: '/seguranca' },
      { text: 'Contratos', link: '/contratos' },
      { text: 'Licença e ativação', link: '/licenca-e-ativacao' },
      { text: 'Validade e carência', link: '/validade-e-carencia' },
      { text: 'Sincronização e revogação', link: '/sincronizacao-e-revogacao' },
      { text: 'Catálogo', link: '/catalogo' },
      { text: 'SDK Java', link: '/sdk-java' },
    ],
    outline: { label: 'Nesta página' },
    docFooter: { prev: 'Anterior', next: 'Próxima' },
    darkModeSwitchLabel: 'Aparência',
    lightModeSwitchTitle: 'Mudar para o modo claro',
    darkModeSwitchTitle: 'Mudar para o modo escuro',
    sidebarMenuLabel: 'Menu',
    returnToTopLabel: 'Voltar ao topo',
    langMenuLabel: 'Idioma',
  },
}))
