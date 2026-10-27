// Shiki theme with the syntax colors from the design tokens ("Code syntax colors on --code-bg").
// TextMate scope selectors: the more specific selector wins, which is how Java type names
// (storage.type.java) get the type color while primitives and JS `const` keep the keyword color.

const KEYWORD = '#C792EA';
const TYPE = '#FFCB6B';
const FUNCTION = '#82AAFF';
const STRING = '#C3E88D';
const NUMBER = '#F78C6C';
const COMMENT = '#8B93A1';
const PLAIN = '#E6E8EC';

export const codeTheme = {
  name: 'its-code',
  type: 'dark',
  colors: {
    'editor.background': '#16181D',
    'editor.foreground': PLAIN,
  },
  tokenColors: [
    { settings: { foreground: PLAIN } },
    { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: COMMENT, fontStyle: 'italic' } },
    {
      scope: [
        'keyword',
        'storage',
        'storage.type',
        'storage.modifier',
        'constant.language',
        'variable.language',
        'storage.type.primitive.java',
        'keyword.operator.new',
        'keyword.operator.expression',
      ],
      settings: { foreground: KEYWORD },
    },
    { scope: ['keyword.operator', 'punctuation'], settings: { foreground: PLAIN } },
    {
      scope: [
        'entity.name.type',
        'entity.name.class',
        'entity.other.inherited-class',
        'support.type',
        'support.class',
        'storage.type.java',
        'storage.type.generic.java',
        'storage.type.object.array.java',
        'entity.name.type.ts',
        'entity.name.type.go',
      ],
      settings: { foreground: TYPE },
    },
    {
      scope: ['entity.name.function', 'support.function', 'meta.function-call.generic', 'entity.name.function.member'],
      settings: { foreground: FUNCTION },
    },
    { scope: ['string', 'punctuation.definition.string', 'string.quoted'], settings: { foreground: STRING } },
    { scope: ['constant.numeric', 'constant.other.number'], settings: { foreground: NUMBER } },
    { scope: ['markup.heading', 'entity.name.section'], settings: { foreground: FUNCTION } },
    { scope: ['markup.italic'], settings: { fontStyle: 'italic' } },
    { scope: ['markup.bold'], settings: { fontStyle: 'bold' } },
  ],
};
