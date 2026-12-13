package app.voltvision.charging

import android.app.NotificationManager
import android.content.Intent
import android.media.*
import android.os.*
import android.provider.Settings
import android.speech.tts.*
import com.facebook.react.bridge.*
import java.util.Locale

class RizzvoltSpeech(private val ctx: ReactApplicationContext): ReactContextBaseJavaModule(ctx) {
 override fun getName()="RizzvoltSpeech"
 private val handler=Handler(Looper.getMainLooper())
 private val audio=ctx.getSystemService(AudioManager::class.java)
 private val notifications=ctx.getSystemService(NotificationManager::class.java)
 private var engine:TextToSpeech?=null
 private var ready=false
 private var generation=0
 private var seq=0
 private var active:Promise?=null
 private val waiting=mutableListOf<(TextToSpeech?)->Unit>()
 private val attrs=AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build()
 private val focusListener=AudioManager.OnAudioFocusChangeListener { change ->
  if(change<0)handler.post{if(active!=null)cancel("Audio focus changed")}
 }
 private val focus by lazy { if(Build.VERSION.SDK_INT>=26) AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK).setAudioAttributes(attrs).setOnAudioFocusChangeListener(focusListener).build() else null }
 private fun finish(id:String?,error:String?){
  if(id!=seq.toString())return
  val promise=active?:return
  active=null
  if(Build.VERSION.SDK_INT>=26)audio.abandonAudioFocusRequest(focus!!) else audio.abandonAudioFocus(focusListener)
  if(error==null)promise.resolve(true) else promise.reject("SPEECH",error)
 }
 private fun cancel(reason:String){
  if(active!=null && ready)engine?.stop()
  finish(seq.toString(),reason)
 }
 private val progress=object:UtteranceProgressListener(){
  override fun onStart(id:String?){android.util.Log.i("RizzvoltVoice","Started "+id)}
  override fun onDone(id:String?){handler.post{android.util.Log.i("RizzvoltVoice","Completed "+id);finish(id,null)}}
  override fun onError(id:String?){handler.post{finish(id,"Speech engine failed. Check voice data.")}}
  override fun onError(id:String?,code:Int){handler.post{finish(id,"Speech error "+code+". Check offline voice data.")}}
  override fun onStop(id:String?,interrupted:Boolean){handler.post{finish(id,"Playback stopped")}}
 }
 private fun connect(callback:(TextToSpeech?)->Unit){
  if(ready){callback(engine);return}
  waiting.add(callback)
  if(waiting.size>1)return
  val gen=++generation
  fun complete(success:Boolean){
   if(gen!=generation || ready)return
   if(success){
    ready=true
    engine?.setOnUtteranceProgressListener(progress)
    engine?.setAudioAttributes(attrs)
   }else{
    generation++
    engine?.shutdown()
    engine=null
   }
   val callbacks=waiting.toList()
   waiting.clear()
   callbacks.forEach{it(engine)}
  }
  try{engine=TextToSpeech(ctx.applicationContext){result->handler.post{complete(result==TextToSpeech.SUCCESS)}}}
  catch(e:Exception){complete(false)}
  handler.postDelayed({complete(false)},16000)
 }
 private fun suppressed():String?=when {
  audio.getStreamVolume(AudioManager.STREAM_MUSIC)==0 -> "Media volume is zero"
  audio.ringerMode!=AudioManager.RINGER_MODE_NORMAL -> "Silent or vibration mode"
  notifications.currentInterruptionFilter !in listOf(NotificationManager.INTERRUPTION_FILTER_ALL,NotificationManager.INTERRUPTION_FILTER_UNKNOWN) -> "Do Not Disturb is on"
  else -> null
 }
 private fun localVoices(tts:TextToSpeech?)=tts?.voices.orEmpty().filter{
  !it.isNetworkConnectionRequired && !it.features.orEmpty().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)
 }
 @ReactMethod fun inspect(p:Promise){
  handler.post{connect{tts->
   try{
    val out=Arguments.createMap()
    out.putString("engine",tts?.defaultEngine)
    out.putString("defaultLanguage",tts?.defaultVoice?.locale?.toLanguageTag())
    out.putString("muted",suppressed())
    out.putInt("volume",audio.getStreamVolume(AudioManager.STREAM_MUSIC))
    out.putInt("max",audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC))
    out.putString("output",when{audio.isBluetoothA2dpOn->"Bluetooth audio available";audio.isWiredHeadsetOn->"Wired headset";else->"System media route"})
    val list=Arguments.createArray()
    localVoices(tts).sortedBy{it.name}.forEach{v->list.pushMap(Arguments.createMap().apply{
     putString("id",v.name);putString("language",v.locale.toLanguageTag())
    })}
    out.putArray("voices",list)
    p.resolve(out)
   }catch(e:Exception){p.reject("INSPECT","Could not query Android speech settings")}
  }}
 }
 @ReactMethod fun speak(text:String,voice:String,language:String,rate:Double,pitch:Double,p:Promise){
  handler.post{
   cancel("Replaced by a newer alert")
   val id=(++seq).toString()
   active=p
   connect{tts->
    if(id!=seq.toString()||active==null)return@connect
    if(tts==null){finish(id,"Speech engine unavailable. Install or enable Android text-to-speech.");return@connect}
    try{
     suppressed()?.let{finish(id,it);return@connect}
     val voices=localVoices(tts)
     val locale=if(language.isBlank())tts.defaultVoice?.locale?:Locale.getDefault() else Locale.forLanguageTag(language)
     val match=voices.firstOrNull{it.name==voice && (language.isBlank()||it.locale.language==locale.language)}
       ?:voices.firstOrNull{it.locale==locale}
       ?:voices.firstOrNull{it.locale.language==locale.language}
     if(match==null||tts.setVoice(match)!=TextToSpeech.SUCCESS){
      finish(id,"Install offline speech data for "+locale.displayLanguage+" or select an installed voice.");return@connect
     }
     tts.setSpeechRate(rate.toFloat());tts.setPitch(pitch.toFloat())
     val got=if(Build.VERSION.SDK_INT>=26)audio.requestAudioFocus(focus!!) else audio.requestAudioFocus(focusListener,AudioManager.STREAM_MUSIC,AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK)
     if(got!=AudioManager.AUDIOFOCUS_REQUEST_GRANTED){finish(id,"Android denied audio focus");return@connect}
     if(tts.speak(text,TextToSpeech.QUEUE_FLUSH,Bundle(),id)!=TextToSpeech.SUCCESS)finish(id,"Speech request rejected")
     handler.postDelayed({if(id==seq.toString()&&active!=null)cancel("Speech timed out")},26000)
    }catch(e:Exception){finish(id,"Android could not start speech")}
   }
  }
 }
 @ReactMethod fun stop(){handler.post{cancel("Playback cancelled")}}
 @ReactMethod fun settings(speech:Boolean,p:Promise){
  try{ctx.startActivity(Intent(if(speech)"com.android.settings.TTS_SETTINGS" else Settings.ACTION_SOUND_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));p.resolve(true)}
  catch(e:Exception){p.reject("SETTINGS","Open Android settings and search for text-to-speech or media volume.")}
 }
 override fun invalidate(){
  handler.post{generation++;cancel("Engine closed");engine?.shutdown();engine=null;ready=false;waiting.clear();handler.removeCallbacksAndMessages(null)}
  super.invalidate()
 }
}