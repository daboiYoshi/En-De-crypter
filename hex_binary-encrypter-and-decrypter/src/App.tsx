/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef, ChangeEvent } from 'react';
import { 
  Binary, 
  Hash, 
  Upload, 
  Download, 
  Copy, 
  Trash2, 
  Moon, 
  Sun, 
  ArrowLeftRight,
  Check,
  FileText,
  Shield,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type Mode = 'encrypt' | 'decrypt';
type Format = 'binary' | 'hex';

export default function App() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<Mode>('encrypt');
  const [format, setFormat] = useState<Format>('hex');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [copied, setCopied] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Theme management
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Conversion Logic
  const textToBinary = (text: string) => {
    return text
      .split('')
      .map((char) => char.charCodeAt(0).toString(2).padStart(8, '0'))
      .join(' ');
  };

  const binaryToText = (bin: string) => {
    try {
      return bin
        .split(/\s+/)
        .filter(b => b.length > 0)
        .map((b) => String.fromCharCode(parseInt(b, 2)))
        .join('');
    } catch (e) {
      return 'Invalid Binary Data';
    }
  };

  const textToHex = (text: string) => {
    return text
      .split('')
      .map((char) => char.charCodeAt(0).toString(16).padStart(2, '0'))
      .join(' ');
  };

  const hexToText = (hex: string) => {
    try {
      return hex
        .split(/\s+/)
        .filter(h => h.length > 0)
        .map((h) => String.fromCharCode(parseInt(h, 16)))
        .join('');
    } catch (e) {
      return 'Invalid Hex Data';
    }
  };

  const bytesToBinary = (bytes: Uint8Array) => {
    let result = '';
    for (let i = 0; i < bytes.length; i++) {
      result += bytes[i].toString(2).padStart(8, '0') + ' ';
      if (i > 10000) { // Limit for UI performance
        result += '... (Truncated for performance)';
        break;
      }
    }
    return result.trim();
  };

  const bytesToHex = (bytes: Uint8Array) => {
    let result = '';
    for (let i = 0; i < bytes.length; i++) {
      result += bytes[i].toString(16).padStart(2, '0') + ' ';
      if (i > 10000) { // Limit for UI performance
        result += '... (Truncated for performance)';
        break;
      }
    }
    return result.trim();
  };

  const handleProcess = useCallback(() => {
    if (!input) {
      setOutput('');
      return;
    }

    if (mode === 'encrypt') {
      if (format === 'binary') {
        setOutput(textToBinary(input));
      } else {
        setOutput(textToHex(input));
      }
    } else {
      if (format === 'binary') {
        setOutput(binaryToText(input));
      } else {
        setOutput(hexToText(input));
      }
    }
  }, [input, mode, format]);

  useEffect(() => {
    handleProcess();
  }, [handleProcess]);

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const arrayBuffer = event.target?.result as ArrayBuffer;
      const bytes = new Uint8Array(arrayBuffer);
      
      if (format === 'binary') {
        setOutput(bytesToBinary(bytes));
      } else {
        setOutput(bytesToHex(bytes));
      }
      setMode('encrypt');
      setInput(`[File: ${file.name}]`);
    };
    reader.readAsArrayBuffer(file);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadResult = () => {
    const element = document.createElement('a');
    const file = new Blob([output], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${fileName || 'converted'}_${format}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const clearAll = () => {
    setInput('');
    setOutput('');
    setFileName(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-800 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight hidden sm:block">
              Hex/Binary <span className="text-indigo-600 dark:text-indigo-400">Vault</span>
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle theme"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Controls Panel */}
          <div className="lg:col-span-4 space-y-6">
            <section className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
                <Zap className="w-4 h-4" /> Configuration
              </h2>
              
              <div className="space-y-4">
                {/* Mode Toggle */}
                <div>
                  <label className="text-xs font-medium text-slate-400 mb-2 block">Operation Mode</label>
                  <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                    <button
                      onClick={() => setMode('encrypt')}
                      className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                        mode === 'encrypt' 
                          ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-indigo-400' 
                          : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                      }`}
                    >
                      Encrypt
                    </button>
                    <button
                      onClick={() => setMode('decrypt')}
                      className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                        mode === 'decrypt' 
                          ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-indigo-400' 
                          : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                      }`}
                    >
                      Decrypt
                    </button>
                  </div>
                </div>

                {/* Format Toggle */}
                <div>
                  <label className="text-xs font-medium text-slate-400 mb-2 block">Output Format</label>
                  <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                    <button
                      onClick={() => setFormat('hex')}
                      className={`flex-1 py-2 text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition-all ${
                        format === 'hex' 
                          ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-indigo-400' 
                          : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                      }`}
                    >
                      <Hash className="w-4 h-4" /> Hex
                    </button>
                    <button
                      onClick={() => setFormat('binary')}
                      className={`flex-1 py-2 text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition-all ${
                        format === 'binary' 
                          ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-indigo-400' 
                          : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                      }`}
                    >
                      <Binary className="w-4 h-4" /> Binary
                    </button>
                  </div>
                </div>

                {/* File Upload */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                  />
                  <label
                    htmlFor="file-upload"
                    className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl hover:border-indigo-500 dark:hover:border-indigo-400 transition-colors cursor-pointer group"
                  >
                    <Upload className="w-8 h-8 text-slate-400 group-hover:text-indigo-500 transition-colors mb-2" />
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                      {fileName ? fileName : 'Upload any file'}
                    </span>
                    <span className="text-xs text-slate-400 mt-1">Convert file bytes to {format}</span>
                  </label>
                </div>
              </div>
            </section>

            {/* Stats/Info */}
            <div className="bg-indigo-600 rounded-2xl p-6 text-white overflow-hidden relative">
              <div className="relative z-10">
                <h3 className="font-bold mb-2">Quick Tip</h3>
                <p className="text-sm text-indigo-100">
                  {mode === 'encrypt' 
                    ? "Encryption converts your plain text or files into machine-readable bytes." 
                    : "Decryption reverses the process. Ensure your input has spaces between bytes for best results."}
                </p>
              </div>
              <ArrowLeftRight className="absolute -bottom-4 -right-4 w-24 h-24 text-indigo-500 opacity-50" />
            </div>
          </div>

          {/* Input/Output Panel */}
          <div className="lg:col-span-8 space-y-6">
            {/* Input Area */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  <FileText className="w-4 h-4" /> Input
                </h2>
                <button 
                  onClick={clearAll}
                  className="text-xs text-slate-400 hover:text-red-500 flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3 h-3" /> Clear
                </button>
              </div>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={mode === 'encrypt' ? "Enter text to encrypt..." : `Enter ${format} data to decrypt...`}
                className="w-full h-48 p-6 bg-transparent resize-none focus:outline-none font-mono text-sm"
              />
            </div>

            {/* Output Area */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  <Zap className="w-4 h-4" /> Result
                </h2>
                <div className="flex gap-2">
                  <button
                    onClick={copyToClipboard}
                    disabled={!output}
                    className={`p-2 rounded-lg transition-all flex items-center gap-2 text-xs font-medium ${
                      copied 
                        ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' 
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-900/30 dark:hover:text-indigo-400'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                  <button
                    onClick={downloadResult}
                    disabled={!output}
                    className="p-2 bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-900/30 dark:hover:text-indigo-400 transition-all flex items-center gap-2 text-xs font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Download className="w-3 h-3" />
                    Download .txt
                  </button>
                </div>
              </div>
              <div className="relative">
                <textarea
                  readOnly
                  value={output}
                  placeholder="Result will appear here..."
                  className="w-full h-64 p-6 bg-slate-50/50 dark:bg-slate-950/50 resize-none focus:outline-none font-mono text-sm text-indigo-600 dark:text-indigo-400"
                />
                <AnimatePresence>
                  {!output && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 flex items-center justify-center pointer-events-none"
                    >
                      <div className="text-center space-y-2 opacity-20">
                        <ArrowLeftRight className="w-12 h-12 mx-auto" />
                        <p className="text-sm font-medium">Waiting for input...</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-4 py-12 border-t border-slate-200 dark:border-slate-800 mt-12">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 opacity-50">
            <Shield className="w-4 h-4" />
            <span className="text-xs font-medium">Secure Client-Side Processing</span>
          </div>
          <div className="flex gap-8 text-xs font-medium text-slate-400">
            <p>No data is sent to any server</p>
            <p>Privacy First</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
