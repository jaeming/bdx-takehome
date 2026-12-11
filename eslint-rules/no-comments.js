const TRIPLE_SLASH_REFERENCE = /^\/\s*<reference\s/;

export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow comments. Intent and trade-offs belong in the README or a ticket, where they are reviewed.",
    },
    messages: {
      noComment:
        "Comments are not allowed. Rename or restructure the code, or record the intent in the README or a ticket.",
    },
    schema: [],
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          const isReferenceDirective =
            comment.type === "Line" && TRIPLE_SLASH_REFERENCE.test(comment.value);
          if (!isReferenceDirective) {
            context.report({ loc: comment.loc, messageId: "noComment" });
          }
        }
      },
    };
  },
};
