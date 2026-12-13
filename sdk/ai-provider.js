/* Explicit provider registration; no default service, API key, or implicit upload. */
const operations=Object.freeze(['anime','oil','watercolor','background','remove','swap','generate','relight','upscale','interpolate']);
export class AIProviderRegistry {
  #providers=new Map();
  register(operation,handler) {
    if(!operations.includes(operation)||typeof handler!=='function')throw new TypeError('Invalid AI provider');
    this.#providers.set(operation,handler);
  }
  available(operation){return this.#providers.has(operation);}
  async run(preset,{source=null,reference=null,prompt='',signal,consent=false}={}) {
    const op=preset?.settings?.operation;
    if(preset?.kind!=='ai'||preset?.mode!=='external'||!operations.includes(op))throw Error('Not an external AI preset');
    const handler=this.#providers.get(op);
    if(!handler)throw Error('Model provider not configured: '+op);
    if(consent!==true)throw Error('Explicit user consent required before processing source media');
    for(const file of [source,reference])if(file!==null&&(!(file instanceof Blob)||!(/^(image|video)\//.test(file.type))))throw Error('Expected image or video media');
    if(op!=='generate'&&!source)throw Error('Source required');
    if(['swap','background'].includes(op)&&!reference)throw Error('Reference media required');
    signal?.throwIfAborted();
    const result=await handler({operation:op,source,reference,prompt:String(prompt).slice(0,4000),settings:{...preset.settings},signal});
    if(!(result instanceof Blob)||!(/^(image|video)\//.test(result.type))||result.size===0)throw Error('Provider returned invalid media');
    return result;
  }
}
export {operations as AI_OPERATIONS};
