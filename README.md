# 🏥 Enhanced Vertigo Logger - Vercel Deployment

**Medical-grade vertigo episode tracker with AI analytics and PWA capabilities**

## 🌟 Live Demo

This is the frontend deployment of the Enhanced Vertigo Logger Stage 2, featuring:

- 📊 **Interactive Analytics Dashboard** with Chart.js visualizations
- 🤖 **AI Pattern Detection** and medical insights
- 📱 **Progressive Web App** (installable on mobile)
- 📄 **PDF Medical Reports** (when backend connected)
- 🎤 **Voice Input** for symptom logging
- 💾 **Offline Functionality** with service worker

## 🎯 Features Demonstrated

### Frontend-Only Demo Mode
- **Episode Logging**: Record vertigo episodes with comprehensive medical fields
- **Analytics Dashboard**: Interactive charts showing severity distribution, trends
- **Pattern Insights**: AI-powered analysis and recommendations
- **PWA Experience**: Add to home screen, offline capability
- **Mobile Responsive**: Optimized for all devices

### Full Features (with Backend)
- **Real AI Analysis**: OpenRouter integration for medical insights
- **PDF Reports**: Professional medical documents for healthcare providers
- **Data Persistence**: SQLite database with comprehensive tracking
- **Advanced Analytics**: Real-time pattern recognition

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript, Chart.js
- **PWA**: Service Worker, Web Manifest
- **Backend**: Rust + Axum + SQLite (separate deployment)
- **AI**: OpenRouter integration (Claude/GPT)
- **Deployment**: Vercel (frontend), Railway/Render (backend)

## 🚀 Local Development

```bash
# Clone the repository
git clone https://github.com/ymcaPrabhu/enhanced-vertigo-logger-stage2

# Serve locally
python -m http.server 8000
# OR
npx serve public/

# Open http://localhost:8000
```

## 🏥 Medical Applications

Perfect for:
- **Patients**: Personal vertigo episode tracking and pattern recognition
- **Healthcare Providers**: Professional insights and reporting tools
- **Medical Research**: Data collection and analysis
- **Clinical Settings**: Mobile-friendly medical documentation

## 📱 Mobile Installation

1. Visit the deployed site on your mobile device
2. Look for "Add to Home Screen" prompt
3. Install as native app with offline capabilities
4. Access anytime, anywhere - even offline!

## 🔗 Full Backend Integration

For complete functionality including real AI analysis and PDF reports, deploy the Rust backend separately and update the API configuration in `config.js`.

**Backend Repository**: [Enhanced Vertigo Logger Stage 2](https://github.com/ymcaPrabhu/enhanced-vertigo-logger-stage2)

---

**Built with ❤️ for the medical community**