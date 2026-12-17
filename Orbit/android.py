from contextlib import chdir
from pathlib import Path
import os,sys,subprocess,shutil,zipfile,tempfile,secrets
os.chdir(Path(__file__).parent)
def run(*args):
 subprocess.run([str(a) for a in args],check=True)
run(sys.executable,'bundle.py')
sdk=Path(os.environ.get('ANDROID_HOME','C:/Android/Sdk'))
java=Path(os.environ.get('ORBIT_JDK','C:/Program Files/Android/openjdk/jdk-21.0.8'))
os.environ['JAVA_HOME']=str(java)
os.environ['PATH']=str(java/'bin')+';'+os.environ['PATH']
tools=sdk/'build-tools'/os.environ.get('ORBIT_BUILD_TOOLS','36.0.0')
jar=sdk/'platforms'/os.environ.get('ORBIT_PLATFORM','android-37.0')/'android.jar'
compiler=sdk/'ndk/26.3.11579264/toolchains/llvm/prebuilt/windows-x86_64/bin/clang.exe'
# Keep the update key outside all project and distribution folders.
home=Path.home()/'.android'/'orbit-local'
home.mkdir(exist_ok=True,parents=True)
key=home/'orbit.jks'
secret=home/'signing-password'
if not secret.exists():
 if key.exists():raise RuntimeError('Missing signing credential')
 secret.write_text(secrets.token_urlsafe(32))
os.environ['ORBIT_SIGN']=secret.read_text().strip()
if not key.exists():
 run('keytool','-genkeypair','-alias','orbit','-keystore',key,'-storepass:env','ORBIT_SIGN','-keypass:env','ORBIT_SIGN','-keyalg','RSA','-keysize','3072','-validity','9000','-dname','CN=Orbit Local')
root=Path.cwd()
with tempfile.TemporaryDirectory(prefix='orbitapk-') as t, chdir(t):
 shutil.copytree(root/'android','android')
 Path('android/res/drawable').mkdir(parents=True,exist_ok=True)
 shutil.copyfile(root/'icon192.png','android/res/drawable/orbit.png')
 run(tools/'aapt2.exe','compile','--dir','android/res','-o','resources.zip')
 run(tools/'aapt2.exe','link','-I',jar,'--manifest','android/AndroidManifest.xml','-o','raw.apk','resources.zip')
 Path('classes').mkdir()
 run('javac','-encoding','UTF-8','--release','8','-classpath',jar,'-d','classes',*Path('android').glob('*.java'))
 run(tools/'d8.bat','--min-api','28','--lib',jar,'--output','.',*Path('classes').rglob('*.class'))
 data=(root/'build/offline.html').read_bytes()
 Path('android/content.inc').write_text(','.join(map(str,data)))
 with zipfile.ZipFile('raw.apk','a',compression=zipfile.ZIP_DEFLATED) as z:
  z.write('classes.dex')
  for abi,target in [('arm64-v8a','aarch64'),('x86_64','x86_64')]:
   run(compiler,'--target='+target+'-linux-android28','-shared','-fPIC','-Os','-s','-Wl,-z,max-page-size=16384','-Wl,-soname,liborbit.so','android/content.c','-o','liborbit.so')
   z.write('liborbit.so','lib/'+abi+'/liborbit.so')
 run(tools/'zipalign.exe','-f','4','raw.apk','aligned.apk')
 run(tools/'apksigner.bat','sign','--ks',key,'--ks-pass','env:ORBIT_SIGN','--v4-signing-enabled','false','--out','ORBIT.apk','aligned.apk')
 run(tools/'apksigner.bat','verify','--verbose','ORBIT.apk')
 run(tools/'aapt.exe','dump','badging','ORBIT.apk')
 shutil.copyfile('ORBIT.apk',root/'dist/ORBIT.apk')
 os.chdir(root)
