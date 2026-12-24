// The house rules that lint can hold a film to. Run by `npm run lint`.
//
//   gertie/theme   colours, fonts and curves come from the style file, never from a scene
//   gertie/smooth  nothing animates a property that makes the browser lay the page out again
//   gertie/clock   scenes take time and chance from the scene clock, so every frame repeats

const COLOUR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/i
const LAYOUT = /^(?:width|height|min(?:Width|Height)|max(?:Width|Height)|top|left|right|bottom|inset|margin\w*|padding\w*|gap|fontSize|letterSpacing|lineHeight|borderWidth|flexBasis)$/
const REPAINT = /^(?:filter|backdropFilter|boxShadow|textShadow)$/
const CSS_LAYOUT = /(?:^|[\s,])(?:all|width|height|top|left|right|bottom|inset|margin[\w-]*|padding[\w-]*|gap|font-size|letter-spacing|filter|box-shadow)\s+[\d.]+m?s\b/

const nameOf = (key) => key?.name ?? key?.value
const words = (visit) => ({
  Literal(node) { if (typeof node.value === 'string') visit(node, node.value) },
  TemplateElement(node) { visit(node, node.value.raw) },
})

const theme = {
  create: (context) => ({
    ...words((node, text) => {
      if (COLOUR.test(text)) context.report({ node, message: `"${text.trim().slice(0, 40)}" is a colour of its own. Take it from \`tokens\`; if the style lacks it, add it to the style file.` })
    }),
    Property(node) {
      if (nameOf(node.key) === 'ease' && node.value.type === 'ArrayExpression' && node.value.elements.every((e) => e?.type === 'Literal' && typeof e.value === 'number')) {
        context.report({ node, message: 'A curve of its own. Use `ease.out`, `ease.inOut`, `ease.soft` or `ease.fall` from the theme.' })
      }
      if (nameOf(node.key) === 'fontFamily' && node.value.type === 'Literal') {
        context.report({ node, message: 'A typeface of its own. Use `tokens.font.display`, `.body` or `.mono`.' })
      }
    },
  }),
}

const smooth = {
  create(context) {
    const check = (object, where) => {
      for (const p of object?.properties ?? []) {
        const name = nameOf(p.key)
        if (LAYOUT.test(name)) context.report({ node: p, message: `${where} animates \`${name}\`, which lays the page out on every frame. Move with x / y and size with scale.` })
        if (REPAINT.test(name)) context.report({ node: p, message: `${where} animates \`${name}\`, which repaints on every frame. Fade a second layer that already has it.` })
      }
    }
    return {
      ...words((node, text) => {
        if (CSS_LAYOUT.test(text)) context.report({ node, message: `The transition "${text.trim().slice(0, 50)}" covers a layout or repaint property. Transition transform and opacity.` })
      }),
      JSXAttribute(node) {
        if (/^(?:animate|exit|whileInView|whileHover|whileTap)$/.test(node.name.name) && node.value?.expression?.type === 'ObjectExpression') check(node.value.expression, node.name.name)
      },
      Property(node) {
        if (nameOf(node.key) === 'animate' && node.value.type === 'ObjectExpression') check(node.value, 'animate')
      },
    }
  },
}

const BANNED = { 'Math.random': 'seeded()', 'Date.now': 'useTime()', 'performance.now': 'useTime()' }
const clock = {
  create: (context) => ({
    CallExpression(node) {
      const { callee } = node
      const name = callee.type === 'MemberExpression' ? `${callee.object.name}.${callee.property.name}` : callee.name
      if (Object.hasOwn(BANNED, name)) context.report({ node, message: `${name}() gives another answer each time. Use ${BANNED[name]} from engine/clock.` })
      if (/^(?:setTimeout|setInterval|requestAnimationFrame)$/.test(name)) context.report({ node, message: `${name}() is a second clock. Read useTime() from engine/clock, or give a preset a delay.` })
    },
  }),
}

export default { rules: { theme, smooth, clock } }
