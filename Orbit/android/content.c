#include <jni.h>
static const unsigned char bundle[] = {
#include "content.inc"
};
JNIEXPORT jbyteArray JNICALL Java_cn_orbit_table21_Main_content(JNIEnv* env, jclass cls) {
  jbyteArray result=(*env)->NewByteArray(env,sizeof(bundle));
  if(result) (*env)->SetByteArrayRegion(env,result,0,sizeof(bundle),(const jbyte*)bundle);
  return result;
}
