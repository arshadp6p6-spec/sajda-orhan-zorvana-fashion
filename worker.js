let generator;
let tokenizer;
let TextStreamer;
self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'load') {
      const library = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.4.0');
      TextStreamer = library.TextStreamer;
      library.env.backends.onnx.wasm.numThreads = 1;
      const model = data.model === 'better' ? 'onnx-community/Qwen2.5-1.5B-Instruct' : 'onnx-community/Qwen2.5-0.5B-Instruct';
      generator = await library.pipeline('text-generation', model, {
        dtype: 'q4', device: 'wasm',
        progress_callback: p => {
          if (p.status === 'progress') self.postMessage({ type: 'progress', file: p.file, percent: Math.round(p.progress || 0) });
        }
      });
      tokenizer = generator.tokenizer;
      self.postMessage({ type: 'ready' });
    } else if (data.type === 'build') {
      if (!generator) throw Error('AI abhi load nahi hua.');
      const messages = [
        { role: 'system', content: 'Design a simple data-entry app. Return only valid JSON with keys title, description, fields. fields is an array of 2 to 6 objects with label and type. Allowed types: text, number, date, textarea, checkbox. Use short labels relevant to the request.' },
        { role: 'user', content: data.request }
      ];
      const prompt = tokenizer.apply_chat_template(messages, { tokenize: false, add_generation_prompt: true });
      const result = await generator(prompt, { max_new_tokens: 256, max_time: 90, do_sample: false, return_full_text: false });
      self.postMessage({ type: 'built', text: result[0]?.generated_text || '' });
    } else if (data.type === 'chat') {
      if (!generator) throw Error('AI abhi load nahi hua.');
      const prompt = tokenizer.apply_chat_template(data.messages, { tokenize: false, add_generation_prompt: true });
      const streamer = new TextStreamer(tokenizer, {
        skip_prompt: true, skip_special_tokens: true,
        callback_function: text => { if (text) self.postMessage({ type: 'chunk', text }); }
      });
      const result = await generator(prompt, {
        max_new_tokens: data.long ? 384 : 160, max_time: data.long ? 90 : 60,
        do_sample: false, return_full_text: false, streamer
      });
      self.postMessage({ type: 'reply', text: result[0]?.generated_text || '' });
    }
  } catch (error) {
    self.postMessage({ type: 'error', message: String(error.message || error) });
  }
};
