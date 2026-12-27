const {app,BrowserWindow,ipcMain,dialog}=require('electron');const fs=require('node:fs');const path=require('node:path');
let win;const file=()=>path.join(app.getPath('userData'),'workspace.json');
function load(){if(!fs.existsSync(file())){fs.mkdirSync(path.dirname(file()),{recursive:true});fs.writeFileSync(file(),JSON.stringify({projects:[],modules:[{name:'Smart POS',status:'Planned'},{name:'Advanced Stock',status:'Planned'}],printer:{connection:'Bluetooth',paper:'80mm',invoice:'A4'},license:{name:'TECNO Universal License V3',status:'Not connected'}},null,2));}return JSON.parse(fs.readFileSync(file(),'utf8'));}
function save(s){fs.writeFileSync(file(),JSON.stringify(s,null,2));return s;}
app.whenReady().then(()=>{load();win=new BrowserWindow({width:1320,height:850,minWidth:980,webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false}});win.loadFile(path.join(__dirname,'index.html'));});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
ipcMain.handle('state',()=>load());ipcMain.handle('save',(_,s)=>save(s));
ipcMain.handle('project:add',async()=>{const r=await dialog.showOpenDialog(win,{properties:['openDirectory']});if(r.canceled)return null;const s=load();s.projects.push({name:path.basename(r.filePaths[0]),path:r.filePaths[0],status:'Selected'});return save(s);});
ipcMain.handle('module:add',(_,m)=>{const s=load();s.modules.push(m);return save(s);});
ipcMain.handle('spec:save',async(_,spec)=>{const r=await dialog.showSaveDialog(win,{defaultPath:'custom-module-spec.json',filters:[{name:'JSON',extensions:['json']}]});if(!r.canceled)fs.writeFileSync(r.filePath,JSON.stringify(spec,null,2));return !r.canceled;});