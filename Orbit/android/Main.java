package cn.orbit.table21;
import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.webkit.*;
import java.nio.charset.StandardCharsets;
public class Main extends Activity {
  static { System.loadLibrary("orbit"); }
  private static native byte[] content();
  private WebView web;
  private final LogExport exporter=new LogExport(this);
  void message(final String text){runOnUiThread(new Runnable(){public void run(){
    android.widget.Toast.makeText(Main.this,text,android.widget.Toast.LENGTH_LONG).show();
  }});}
  @Override protected void onActivityResult(int request,int code,android.content.Intent intent){
    super.onActivityResult(request,code,intent);
    if(request==44)exporter.copy(code==RESULT_OK&&intent!=null?intent.getData():null);
  }
  void updateStatus(String type,String value){
    runOnUiThread(()->{
      if(!isDestroyed())web.evaluateJavascript("window.orbitUpdateStatus&&window.orbitUpdateStatus("+org.json.JSONObject.quote(type)+","+org.json.JSONObject.quote(value)+")",null);
    });
  }
  private void hideBars(){
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
  }
  @Override public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus);if(focus)hideBars();}
  @Override protected void onCreate(Bundle state) {
    super.onCreate(state);hideBars();
    web=new WebView(this);web.setBackgroundColor(0xff111c26);
    web.setWebViewClient(new WebViewClient(){
      public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
    });
    WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setBlockNetworkLoads(true);
    s.setTextZoom(100);
    web.addJavascriptInterface(new Updates(this),"OrbitUpdates");
    web.addJavascriptInterface(exporter,"OrbitExport");setContentView(web);
    web.loadDataWithBaseURL("https://orbit.invalid/",new String(content(),StandardCharsets.UTF_8),"text/html","UTF-8",null);
  }
  @Override public void onBackPressed(){
    web.evaluateJavascript("!!(window.orbitBack && window.orbitBack())",new ValueCallback<String>(){public void onReceiveValue(String v){if(!"true".equals(v))moveTaskToBack(true);}});
  }
}
