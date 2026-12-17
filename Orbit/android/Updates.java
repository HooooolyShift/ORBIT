package cn.orbit.table21;
import android.content.Intent;
import android.content.pm.*;
import android.net.Uri;
import android.provider.Settings;
import android.webkit.JavascriptInterface;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import java.util.Arrays;
import org.json.*;
import javax.net.ssl.HttpsURLConnection;

final class Updates {
 private static final String REPO="HooooolyShift/ORBIT";
 private final Main host;
 private boolean running;
 private volatile String tag,hash,url;
 Updates(Main activity){host=activity;}
 private void report(String type,String value){host.updateStatus(type,value);}
 @JavascriptInterface public void check(){run(false);}
 @JavascriptInterface public void install(){run(true);}
 private synchronized void run(final boolean install){
  if(running){report("notice","正在检查或下载，请稍候。");return;}
  running=true;
  new Thread(()->{
   try{if(install)download();else latest();}
   catch(Exception e){report("error",install?"下载或校验失败，未安装。请重新检查。":"无法获取正式版，请检查网络后重试。");}
   finally{synchronized(Updates.this){running=false;}}
  },"orbit-update").start();
 }
 private static byte[] read(String address,int limit) throws Exception {
  URL url=new URL(address);
  for(int redirects=0;redirects<5;redirects++){
   String h=url.getHost();
   if(!url.getProtocol().equals("https")||!(h.equals("github.com")||h.equals("api.github.com")||h.endsWith(".githubusercontent.com")))throw new IOException();
   HttpsURLConnection c=(HttpsURLConnection)url.openConnection();
   try{
    c.setConnectTimeout(12000);c.setReadTimeout(20000);c.setUseCaches(false);
    c.setInstanceFollowRedirects(false);c.setRequestProperty("User-Agent","ORBIT-Android");
    int code=c.getResponseCode();
    if(code>=300&&code<400){url=new URL(url,c.getHeaderField("Location"));continue;}
    if(code!=200||c.getContentLengthLong()>limit)throw new IOException();
    try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
     byte[] b=new byte[16384];int n;
     while((n=in.read(b))!=-1){if(out.size()+n>limit)throw new IOException();out.write(b,0,n);}
     return out.toByteArray();
    }
   }finally{c.disconnect();}
  }
  throw new IOException();
 }
 private void latest() throws Exception {
  tag=null;
  JSONObject release=new JSONObject(new String(read("https://api.github.com/repos/"+REPO+"/releases/latest",1048576),"UTF-8"));
  String name=release.getString("tag_name");
  if(!name.matches("v[0-9]{1,6}[.][0-9]{1,6}[.][0-9]{1,6}")||release.getBoolean("draft")||release.getBoolean("prerelease"))throw new IOException();
  JSONArray assets=release.getJSONArray("assets");
  for(int i=0;i<assets.length();i++){
   JSONObject a=assets.getJSONObject(i);
   if(!"ORBIT.apk".equals(a.getString("name")))continue;
   String digest=a.getString("digest");
   if(!digest.matches("sha256:[0-9a-f]{64}"))throw new IOException();
   hash=digest.substring(7);
   url="https://github.com/"+REPO+"/releases/download/"+name+"/ORBIT.apk";
   tag=name;report("release",name);return;
  }
  throw new IOException();
 }
 private void download() throws Exception {
  if(tag==null)throw new IOException();
  PackageManager pm=host.getPackageManager();
  if(!pm.canRequestPackageInstalls()){
   host.runOnUiThread(()->{
    try{host.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+host.getPackageName())));}
    catch(Exception ignored){}
   });
   report("notice","如需安装，请允许 ORBIT 安装应用后重新检查更新。");return;
  }
  byte[] data=read(url,16777216);
  StringBuilder check=new StringBuilder();
  for(byte b:MessageDigest.getInstance("SHA-256").digest(data))check.append(String.format(java.util.Locale.ROOT,"%02x",b&255));
  if(!hash.equals(check.toString()))throw new IOException();
  File tmp=File.createTempFile("candidate",".apk",host.getCacheDir());
  try{
   try(FileOutputStream out=new FileOutputStream(tmp)){out.write(data);}
   PackageInfo current=pm.getPackageInfo(host.getPackageName(),PackageManager.GET_SIGNING_CERTIFICATES);
   PackageInfo candidate=pm.getPackageArchiveInfo(tmp.getPath(),PackageManager.GET_SIGNING_CERTIFICATES);
   if(candidate==null||!current.packageName.equals(candidate.packageName)||!("v"+candidate.versionName).equals(tag)
    ||candidate.getLongVersionCode()<=current.getLongVersionCode()
    ||!Arrays.equals(current.signingInfo.getApkContentsSigners(),candidate.signingInfo.getApkContentsSigners()))throw new IOException();
   if(!tmp.renameTo(new File(host.getCacheDir(),"verified.apk")))throw new IOException();
  }finally{tmp.delete();}
  host.runOnUiThread(()->{
   try{
    Intent install=new Intent(Intent.ACTION_VIEW).setDataAndType(UpdateFile.URI,UpdateFile.MIME);
    host.startActivity(install.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
    report("notice","校验通过，请在系统安装界面确认。");
   }catch(Exception e){report("error","无法打开系统安装程序。");}
  });
 }
}
