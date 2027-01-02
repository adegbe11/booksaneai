export const bindings = {Emerald:'#104d41', Burgundy:'#752438', Midnight:'#20365a', Ivory:'#ebdfc4', Charcoal:'#323436'};
export type Binding = keyof typeof bindings;
export function bindingColor(name?: Binding) {
  return name && Object.hasOwn(bindings,name) ? bindings[name] : undefined;
}
