package cn.orbit.table21;
import android.content.Intent;
import android.webkit.JavascriptInterface;
import android.util.Base64;
import java.io.*;
final class LogExport {
 private final Main host;
 private File pending;
 private String title;
 private FileOutputStream stream;
 LogExport(Main activity){host=activity;}
 @JavascriptInterface public synchronized boolean begin(String name) throws IOException {
  if(pending!=null||!name.matches("ORBIT-[0-9]+-[0-9]+[.]zip"))return false;
  title=name;
  pending=File.createTempFile("export",".zip",host.getCacheDir());
  stream=new FileOutputStream(pending);return true;
 }
 @JavascriptInterface public synchronized void chunk(String encoded) throws IOException {
  if(stream==null||encoded.length()>32768)throw new IOException();
  stream.write(Base64.decode(encoded,Base64.NO_WRAP));
 }
 @JavascriptInterface public synchronized void finish() throws IOException {
  stream.close();stream=null;
  host.runOnUiThread(new Runnable(){public void run(){
   Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE);
   i.setType("application/zip");i.putExtra(Intent.EXTRA_TITLE,title);
   try{host.startActivityForResult(i,44);}catch(Exception e){copy(null);}
  }});
 }
 synchronized void copy(final android.net.Uri uri){
  if(pending==null)return;
  final File src=pending;pending=null;
  if(uri==null){src.delete();host.message("未导出，日志仍保留在本机");return;}
  new Thread(new Runnable(){public void run(){
   boolean ok=false;
   try(InputStream in=new FileInputStream(src);OutputStream out=host.getContentResolver().openOutputStream(uri,"w")){
    byte[] buf=new byte[32768];int n;
    while((n=in.read(buf))!=-1)out.write(buf,0,n);
    out.flush();ok=true;
   }catch(Exception e){ok=false;}finally{src.delete();}
   host.message(ok?"已导出对局日志":"保存失败，请重新导出");
  }}).start();
 }
}
