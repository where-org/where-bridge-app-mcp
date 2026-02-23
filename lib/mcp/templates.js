const templates = { 

  createContext: (scope, description) => {

    if (!scope.length) {
      return null;
    }

    const context = scope.reduce((o, v) => {

      const { scope: s, at: a, data: d, condition: c, returns: r } = o;

      // scope
      const scope = `${v.name}: ${v.schema.description}`;

      // data
      const dataProperties = Object.entries(v.schema.items.properties).reduce((o, [k, v]) => (
        'readOnly' in v ? o : { ...o, [k]: v }
      ), {});

      const dataSchema = JSON.stringify(
        { ...v.schema, items: { ...v.schema.items, properties: dataProperties } }
      );

      const data = `${v.name}: ${dataSchema}`;

      // condition
      const condition = `${v.name}: ${JSON.stringify(v.condition)}`;

      // returns
      const returnsProperties = Object.entries(v.schema.items.properties).reduce((o, [k, v]) => (
        'writeOnly' in v ? o : { ...o, [k]: v }
      ), {});

      const returnsSchema = JSON.stringify(
        { ...v.schema, items: { ...v.schema.items, properties: returnsProperties } }
      );

      const returns = `${v.name}: ${returnsSchema}`;

      // context
      const context = { scope: [s, scope], data: [d, data], condition: [c, condition], returns: [r, returns] };

      return Object.entries(context).reduce((o, [k, v]) => {

        const [v1, v2] = v;
        return { ...o, [k]: v1 ? `${v1}\n    ${v2}` : v2 };

      }, { description });

    }, {});

    return context;

  },

  // get
  get: (context) => {
    const template = `This API: ${context.description}

This Tool: Retrieves data from where-server (REST API / GET).

Args:
  scope: (required) Target scope to retrieve:
    # @-prefixed scopes return metadata instead of data.
    ${context.scope}

  condition: (optional) Query conditions for filtering, sorting, and paginating:
    ${context.condition}

Returns:
  scope: Response data based on the specified scope:
    ${context.returns}
    `;

    return template;
  },

  // post
  post: (context) => {
    const template = `This API: ${context.description}

This Tool: Adds data to where-server (REST API / POST). 

Args:
  scope: (required) Target scope to add:
    ${context.scope}

  data: (required) Data to add:
    ${context.data}

Returns:
  scope: Response data based on the specified scope:
    ${context.returns}
    `;

    return template;
  },

  // put
  put: (context) => {
    const template = `This API: ${context.description}

This Tool: Updates data on where-server (REST API / PUT).

Args:
  scope: (required) Target scope to update:
    ${context.scope}

  data: (required) Data to update:
    ${context.data}

  condition: (required) Conditions to identify target records:
    ${context.condition}

Returns:
  scope: Response data based on the specified scope:
    ${context.returns}
    `;

    return template;
  },

  // delete
  delete: (context) => {
    const template = `This API: ${context.description}

This Tool: Deletes data from where-server (REST API / DELETE).

Args:
  scope: (required) Target scope to delete:
    ${context.scope}

  condition: (required) Conditions to identify target records:
    ${context.condition}

Returns:
  scope: Response data based on the specified scope:
    ${context.returns}
    `;

    return template;
  },

};

export { templates };
