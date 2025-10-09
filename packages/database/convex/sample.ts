import { internalMutation } from "./_generated/server";

export const insertMessage = internalMutation({
    args: {},
    handler: async (ctx) => {
        return await ctx.db.insert("sample", {
            message: "Hello World",
            createdAt: Date.now(),
        });
    },
});
