/* Settings you can edit in a text editor. The game also has a settings screen (the cog button).
   The AI conversation is OFF by default: the game then uses its built-in replies and needs no internet.
   Keys typed in the settings screen are saved only in this browser on this laptop. */
window.CONFIG={
  boyfriendName:'DANIEL',
  // Presets for the provider switch. Check each provider's own docs if a name stops working.
  providers:{
    off:{label:'Off (built-in replies, no internet)'},
    deepseek:{label:'DeepSeek',baseUrl:'https://api.deepseek.com',model:'deepseek-flash'},
    qwen:{label:'Qwen (Alibaba Cloud Model Studio)',baseUrl:'https://YOUR-WORKSPACE-ID.cn-beijing.maas.aliyuncs.com/compatible-mode/v1',model:'qwen4-max'},
    custom:{label:'Other (OpenAI-compatible)',baseUrl:'',model:''}
  },
  aiTimeoutMs:8000
};
