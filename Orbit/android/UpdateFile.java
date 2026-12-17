package cn.orbit.table21;
import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

// One read-only, explicitly granted URI. No arbitrary user-supplied paths.
public final class UpdateFile extends ContentProvider {
 static final String MIME="application/vnd.android.package-archive";
 static final Uri URI=Uri.parse("content://cn.orbit.table21.update/ORBIT.apk");
 @Override public boolean onCreate(){return true;}
 private File file(){return new File(getContext().getCacheDir(),"verified.apk");}
 @Override public String getType(Uri uri){return URI.equals(uri)?MIME:null;}
 @Override public ParcelFileDescriptor openFile(Uri uri,String mode)throws FileNotFoundException{
  if(!URI.equals(uri)||!"r".equals(mode))throw new FileNotFoundException();
  return ParcelFileDescriptor.open(file(),ParcelFileDescriptor.MODE_READ_ONLY);
 }
 @Override public Cursor query(Uri uri,String[] projection,String selection,String[] args,String sort){
  if(!URI.equals(uri))return null;
  String[] columns=projection==null?new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE}:projection;
  MatrixCursor cursor=new MatrixCursor(columns);
  MatrixCursor.RowBuilder row=cursor.newRow();
  for(String c:columns){
   if(OpenableColumns.DISPLAY_NAME.equals(c))row.add("ORBIT.apk");
   else if(OpenableColumns.SIZE.equals(c))row.add(file().length());
   else row.add(null);
  }
  return cursor;
 }
 @Override public int delete(Uri u,String s,String[] a){throw new UnsupportedOperationException();}
 @Override public int update(Uri u,ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
 @Override public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
}
