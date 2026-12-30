# 🏋️ VGym - Professional Gym Management Application

A modern, responsive React-based gym management application with advanced features, professional code architecture, and enterprise-level best practices.

## ✨ Features

### 🎯 Core Functionality
- **Home Dashboard** - Welcome page with gym overview
- **Services Management** - Equipment and service catalog
- **Coaches Directory** - Trainer profiles with audio introductions
- **Shopping Cart** - Equipment purchase system
- **User Authentication** - Secure login/logout system
- **Responsive Design** - Mobile-first approach

### 🎵 Audio Management
- **Auto-play Audio** - Automatic coach audio playback
- **Single Audio Playback** - Only one audio plays at a time
- **Smart Audio Control** - Automatic stop when switching coaches

### 🛒 Shopping Features
- **Cart Management** - Add, remove, update cart items
- **Local Storage** - Persistent cart data
- **Toast Notifications** - User feedback system
- **Product Details** - Detailed equipment information

### 🎨 UI/UX Features
- **Modern Design** - Clean, professional interface
- **Loading States** - Smooth user experience
- **Error Handling** - Comprehensive error management
- **Accessibility** - WCAG compliant components
- **Theme Support** - Light/dark mode ready

## 🚀 Technology Stack

### Frontend
- **React 19** - Latest React with concurrent features
- **Vite** - Fast build tool and dev server
- **React Router** - Client-side routing
- **Bootstrap 5** - UI framework
- **SCSS** - Advanced styling
- **React Toastify** - Notification system

### Development Tools
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Concurrently** - Run multiple commands
- **JSON Server** - Mock API server

### Performance & Quality
- **Lazy Loading** - Code splitting for better performance
- **Error Boundaries** - Graceful error handling
- **Custom Hooks** - Reusable logic
- **Context API** - Global state management
- **TypeScript-like Documentation** - Professional code documentation

## 📁 Project Structure

```
vgym/
├── public/
│   ├── Data/
│   │   └── db.json          # Mock API data
│   └── vite.svg
├── src/
│   ├── Components/          # React components
│   │   ├── About/
│   │   ├── Banner/
│   │   ├── Coaches/
│   │   ├── Details/
│   │   ├── Form/
│   │   ├── Navbar/
│   │   ├── Services/
│   │   └── ...
│   ├── assets/              # Static assets
│   │   ├── *.mp3           # Audio files
│   │   └── *.mp4           # Video files
│   ├── context/             # React Context
│   │   └── AppContext.jsx   # Global state management
│   ├── hooks/               # Custom hooks
│   │   ├── useApi.js        # API management
│   │   └── useLocalStorage.js # Storage management
│   ├── utils/               # Utility functions
│   │   └── index.js         # Common utilities
│   ├── images/              # Image assets
│   ├── App.jsx              # Main app component
│   ├── main.jsx             # App entry point
│   └── index.css            # Global styles
├── package.json
├── vite.config.js
└── README.md
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd vgym
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development servers**
   ```bash
   npm run dev
   ```
   This will start both:
   - Vite dev server on `http://localhost:5174/`
   - JSON Server on `http://localhost:4030/`

4. **Build for production**
   ```bash
   npm run build
   ```

## 🎮 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start both Vite and JSON servers |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run json-server` | Start only JSON server |

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
VITE_API_BASE_URL=http://localhost:4030
VITE_APP_NAME=VGym
VITE_APP_VERSION=1.0.0
```

### JSON Server Configuration
The mock API server runs on port 4030 and serves data from `public/Data/db.json`.

## 📚 API Endpoints

### Equipment Data
- `GET /data` - Get all equipment
- `GET /data/:id` - Get specific equipment
- `POST /data` - Add new equipment
- `PUT /data/:id` - Update equipment
- `DELETE /data/:id` - Delete equipment

## 🎨 Customization

### Styling
- Modify `src/App.css` for global styles
- Component-specific styles in `src/Components/*/ComponentName.scss`
- Bootstrap classes available throughout the app

### Adding New Features
1. Create component in `src/Components/`
2. Add route in `src/App.jsx`
3. Update navigation in `src/Components/Navbar/`
4. Add any new utilities to `src/utils/`

## 🧪 Testing

### Manual Testing Checklist
- [ ] Home page loads correctly
- [ ] Navigation works on all pages
- [ ] Audio playback functions properly
- [ ] Cart operations work as expected
- [ ] Form submissions are handled
- [ ] Responsive design on mobile devices
- [ ] Error states display properly

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel
1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Follow the prompts

### Deploy to Netlify
1. Build the project: `npm run build`
2. Upload `dist/` folder to Netlify
3. Configure build settings if needed

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Test thoroughly
5. Commit with descriptive messages
6. Push to your branch
7. Create a pull request

### Code Standards
- Follow ESLint configuration
- Use meaningful variable names
- Add JSDoc comments for functions
- Write descriptive commit messages
- Test your changes before submitting

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Team

- **Lead Developer** - [Your Name]
- **UI/UX Designer** - [Designer Name]
- **Backend Developer** - [Backend Developer Name]

## 📞 Support

For support and questions:
- Create an issue in the repository
- Email: support@vgym.com
- Documentation: [Wiki Link]

## 🔄 Changelog

### Version 1.0.0 (Current)
- ✅ Initial release
- ✅ Core functionality implemented
- ✅ Professional code architecture
- ✅ Audio management system
- ✅ Shopping cart functionality
- ✅ Responsive design
- ✅ Error handling
- ✅ Performance optimizations

---

**Built with ❤️ using React and modern web technologies**
