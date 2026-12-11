const REFERENCE_DIRECTIVE = /^\/\s*<reference\s+(path|types|lib|no-default-lib)="[^"]*"\s*\/>\s*$/;

const TEMPLATE_COMMENT_MARKERS = {
  html: "<!--",
  svg: "<!--",
  css: "/*",
};

export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow comments, including comments inside Lit html/svg/css templates. Intent and trade-offs belong in the README or a ticket, where they are reviewed.",
    },
    messages: {
      noComment:
        "Comments are not allowed. Rename or restructure the code, or record the intent in the README or a ticket.",
      noTemplateComment:
        "Comments inside Lit templates are not allowed: they ship to the browser and can carry tool directives. Record the intent in the README or a ticket.",
    },
    schema: [],
  },
  create(context) {
    const sourceCode = context.sourceCode;

    function isLeadingReferenceDirective(comment) {
      const firstStatement = sourceCode.ast.body[0];
      const beforeAnyCode = !firstStatement || comment.range[1] <= firstStatement.range[0];
      const onItsOwnLine =
        sourceCode.lines[comment.loc.start.line - 1].slice(0, comment.loc.start.column).trim()
          .length === 0;
      return (
        comment.type === "Line" &&
        beforeAnyCode &&
        onItsOwnLine &&
        REFERENCE_DIRECTIVE.test(comment.value)
      );
    }

    return {
      Program() {
        for (const comment of sourceCode.getAllComments()) {
          if (!isLeadingReferenceDirective(comment)) {
            context.report({ loc: comment.loc, messageId: "noComment" });
          }
        }
      },
      TaggedTemplateExpression(node) {
        if (node.tag.type !== "Identifier") {
          return;
        }
        const marker = TEMPLATE_COMMENT_MARKERS[node.tag.name];
        if (marker && node.quasi.quasis.some((quasi) => quasi.value.raw.includes(marker))) {
          context.report({ node, messageId: "noTemplateComment" });
        }
      },
    };
  },
};
