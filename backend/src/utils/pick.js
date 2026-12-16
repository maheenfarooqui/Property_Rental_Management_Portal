// Copies only the allowed fields, so a request body can never set anything else
const pick = (source, fields) =>
  Object.fromEntries(
    fields.filter((field) => source?.[field] !== undefined).map((field) => [field, source[field]])
  );

export default pick;
