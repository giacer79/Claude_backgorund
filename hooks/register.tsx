import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { buildScene } from './scene.js'

// Dolomiti d'inverno: ghiaccio e neve di giorno, notte stellata di sera.
const { theme, problems } = makeColors({
  label: 'Dolomiti inverno',
  roles: { accent: '#2f6f9f', danger: '#b8322a', success: '#2f7a4f', warning: '#a8741a', pro: '#7a4f8c' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e3ebf3',
        'surface-1': '#eaf1f7',
        'surface-2': '#f2f6fb',
        'text-primary': '#1a2634',
        'text-secondary': '#3b4b5d',
        'text-muted': '#546475',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0c1128',
        'surface-1': '#121936',
        'surface-2': '#182041',
        'surface-3': '#1d2646',
        'text-primary': '#eef2fb',
        'text-secondary': '#c3cce0',
        'text-muted': '#9aa6c2',
      },
    },
  },
})

const LOOK: ThemeSetArgs = {
  colors: theme,
  backdrop: { scene: 'dolomiti', glass: { blur: 18, opacity: 0.72 } },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    try {
      const set = await $.theme.set(LOOK)

      if (!set.isDrawn) {
        $.ui.status(set.reason)
      }
    } catch (error) {
      $.ui.log(String(error))
      await $.theme.set({ colors: theme })
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)
    const now = new Date()
    const elapsed = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()

    return <Svg source={buildScene(elapsed)} alt="Dolomiti innevate, abeti illuminati e una baita a Natale" isInteractive />
  })
}
