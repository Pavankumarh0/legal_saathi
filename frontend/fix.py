import re
path = r"c:\Users\Pavan Kumar H\Documents\projects\legal_saathi\frontend\src\app\guide\page.tsx"
with open(path, "r", encoding="utf-8") as f:
    text = f.read()

text = text.replace("className={\\group relative p-8 bg-white/5 border border-white/10 rounded-3xl \\ transition-all duration-500 backdrop-blur-xl\\}", "className={`group relative p-8 bg-white/5 border border-white/10 rounded-3xl ${colorCls.hoverBorder} transition-all duration-500 backdrop-blur-xl`}")
text = text.replace("className={\\w-12 h-12 \\ border \\ rounded-2xl flex items-center justify-center mb-6\\}", "className={`w-12 h-12 ${colorCls.bg} border ${colorCls.border} rounded-2xl flex items-center justify-center mb-6`}")
text = text.replace("className={\\w-6 h-6 \\\\}", "className={`w-6 h-6 ${colorCls.text}`}")
text = text.replace("className={\\\\ font-medium\\}", "className={`${colorCls.stepText} font-medium`}")

with open(path, "w", encoding="utf-8") as f:
    f.write(text)
print("Done")
