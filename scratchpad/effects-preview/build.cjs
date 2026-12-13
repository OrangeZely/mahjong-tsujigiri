const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
const w=require('next/dist/compiled/webpack/webpack');
w.webpack({mode:'production',entry:path.join(__dirname,'preview.tsx'),output:{path:path.join(root,'out/effects-preview'),filename:'preview.js'},resolve:{extensions:['.tsx','.ts','.js'],alias:{'@/i18n/client$':path.join(__dirname,'locale.tsx'),'@':path.join(root,'src')}},module:{rules:[{test:/\.tsx?$/,exclude:/node_modules/,use:path.join(__dirname,'ts-loader.cjs')}]},optimization:{minimize:false}},(error,stats)=>{
 if(error||stats.hasErrors()){console.error(error||stats.toString({all:false,errors:true}));process.exitCode=1;return;}
 const css=fs.readdirSync(path.join(root,'out/_next/static/css')).filter(x=>x.endsWith('.css'));
 const html=fs.readFileSync(path.join(__dirname,'template.html'),'utf8').replace('<!-- APP_CSS -->',css.map(x=>`<link rel="stylesheet" href="/_next/static/css/${x}">`).join(''));
 fs.writeFileSync(path.join(root,'out/effects-preview/index.html'),html);
 console.log(stats.toString({all:false,assets:true,errors:true,warnings:true}));
});
