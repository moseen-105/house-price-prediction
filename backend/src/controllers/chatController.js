const supabase = require('../config/supabase');
const aiService = require('../services/aiService');

const sendMessageToAI = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ success: false, message: 'Message text is a mandatory requirement' });
    }

    const userId = req.user._id;

    // Load or create chat document
    let { data: chat, error: fetchError } = await supabase
      .from('chats')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (fetchError && !supabase.supabaseUrl.includes('placeholder')) {
      return res.status(500).json({ success: false, message: fetchError.message });
    }

    let messagesList = [];
    if (chat) {
      messagesList = chat.messages || [];
    } else {
      // Create new chat row
      const { data: newChat, error: createError } = await supabase
        .from('chats')
        .insert([{ user_id: userId, messages: [] }])
        .select()
        .single();
      
      if (!createError && newChat) {
        messagesList = [];
      }
    }

    // Call chatbot engine with recent history
    const botReply = await aiService.askChatbot(text, messagesList, req.user);

    // Save user query and chatbot response
    const updatedMessages = [
      ...messagesList,
      { sender: 'user', text, timestamp: new Date() },
      { sender: 'ai', text: botReply, timestamp: new Date() }
    ];

    if (chat || !supabase.supabaseUrl.includes('placeholder')) {
      await supabase
        .from('chats')
        .update({ messages: updatedMessages })
        .eq('user_id', userId);
    }

    res.json({
      success: true,
      sender: 'ai',
      text: botReply,
      timestamp: new Date()
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getChatHistory = async (req, res) => {
  try {
    const { data: chat, error } = await supabase
      .from('chats')
      .select('messages')
      .eq('user_id', req.user._id)
      .maybeSingle();

    if (error && !supabase.supabaseUrl.includes('placeholder')) {
      return res.status(500).json({ success: false, message: error.message });
    }

    res.json({ success: true, data: chat ? chat.messages : [] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  sendMessageToAI,
  getChatHistory
};
