import { z } from 'zod';

const [scope, data, condition] = Array.from({ length: 3 }, _ => z.string());

const inputSchema = {
  get   : { scope, condition: condition.optional() },
  post  : { scope, data },
  put   : { scope, data, condition },
  delete: { scope, condition },
};

const tools = async (wc) => {

  const tools = {

    get: async ({ scope, condition }) => {
      const res = await wc.get(scope, condition ? JSON.parse(condition) : undefined);
      return { content: [{ type: 'text', text: JSON.stringify(res) }] };
    },

    post: async ({ scope, data }) => {
      const res = await wc.post(scope, JSON.parse(data));
      return { content: [{ type: 'text', text: JSON.stringify(res) }] };
    },

    put: async ({ scope, data, condition }) => {
      const res = await wc.put(scope, JSON.parse(data), JSON.parse(condition));
      return { content: [{ type: 'text', text: JSON.stringify(res) }] };
    },

    delete: async ({ scope, condition }) => {
      const res = await wc.delete(scope, JSON.parse(condition));
      return { content: [{ type: 'text', text: JSON.stringify(res) }] };
    },

  };

  return tools;

};

export { inputSchema, tools };
