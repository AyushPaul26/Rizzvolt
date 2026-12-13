package app.voltvision.charging
import android.content.*
import android.net.Uri
import android.os.*
import android.provider.Settings
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.*
import com.facebook.react.uimanager.ViewManager

class ChargingBroadcastReceiver(private val wake:()->Unit): BroadcastReceiver(){
 private var slept = false
 override fun onReceive(c:Context,i:Intent){
  when(i.action){
   Intent.ACTION_SCREEN_OFF -> { slept=true; return }
   Intent.ACTION_SCREEN_ON -> {
    if(slept) wake()
    slept=false
    return
   }
  }
  runCatching { c.startService(Intent(c,ChargingHeadlessService::class.java)) }
 }
}
class GuardPackage:ReactPackage {
 override fun createNativeModules(c:ReactApplicationContext)=listOf<NativeModule>(Guard(c),RizzvoltSpeech(c))
 override fun createViewManagers(c:ReactApplicationContext)=emptyList<ViewManager<in Nothing,in Nothing>>()
}
class Guard(val c:ReactApplicationContext):ReactContextBaseJavaModule(c){
 override fun getName()="Guard"
 @Volatile private var display=false
 private val receiver=ChargingBroadcastReceiver {
  val battery=c.registerReceiver(null,IntentFilter(Intent.ACTION_BATTERY_CHANGED))
  if(display && running && (battery?.getIntExtra("plugged",0) ?: 0)>0) launch()
 }
 @ReactMethod fun displayEnabled(enabled:Boolean){display=enabled}
 @Volatile private var running=false
 @ReactMethod @Synchronized fun watch(on:Boolean){
  if(on==running)return
  if(on)c.registerReceiver(receiver,IntentFilter().apply{
   addAction(Intent.ACTION_SCREEN_ON)
   addAction(Intent.ACTION_SCREEN_OFF)
   addAction(Intent.ACTION_POWER_CONNECTED)
   addAction(Intent.ACTION_POWER_DISCONNECTED)
   addAction(Intent.ACTION_BATTERY_CHANGED)
  }) else c.unregisterReceiver(receiver)
  running=on
 }
 override fun invalidate(){watch(false);super.invalidate()}
 @ReactMethod fun sample(p:Promise){
  val b=c.registerReceiver(null,IntentFilter(Intent.ACTION_BATTERY_CHANGED))
  val scale=b?.getIntExtra("scale",0)?:0
  if(b==null||scale<=0){p.reject("BATTERY","No battery data");return}
  p.resolve(Arguments.createMap().apply{
   putInt("level",100*b.getIntExtra("level",-1)/scale)
   putBoolean("plug",b.getIntExtra("plugged",0)>0)
   if(b.hasExtra("temperature")) putDouble("temp",b.getIntExtra("temperature",0)/10.0) else putNull("temp")
   putBoolean("monitor",running)
   putBoolean("charging",b.getIntExtra("status",0)==BatteryManager.BATTERY_STATUS_CHARGING)
   putString("source",when(b.getIntExtra("plugged",0)){1->"AC";2->"USB";4->"Wireless";8->"Dock";0->"Unplugged";else->"Other"})
   val volts=b.getIntExtra("voltage",0)
   if(volts>0)putDouble("voltage",volts/1000.0) else putNull("voltage")
   val eta=if(Build.VERSION.SDK_INT>=28)runCatching{c.getSystemService(BatteryManager::class.java).computeChargeTimeRemaining()}.getOrDefault(-1L) else -1L
   if(eta>0)putDouble("etaMs",eta.toDouble()) else putNull("etaMs")
   putBoolean("overlay",Settings.canDrawOverlays(c))
   putBoolean("free",c.getSystemService(PowerManager::class.java).isIgnoringBatteryOptimizations(c.packageName))
  })
 }
 @ReactMethod fun settings(overlay:Boolean,p:Promise){
  val i=if(overlay)Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,Uri.parse("package:"+c.packageName)) else Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)
  runCatching{c.startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))}.onSuccess{p.resolve(true)}.onFailure{p.reject("SETTINGS",it)}
 }
 @ReactMethod fun launch(){
  if(Settings.canDrawOverlays(c))runCatching{c.startActivity(Intent(c,MainActivity::class.java).apply{
   action=Intent.ACTION_VIEW
   data=Uri.parse("rizzvolt:///charging-overlay?auto=1")
   addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
  })}
 }
 @ReactMethod fun lock(on:Boolean,hide:Boolean){
  c.currentActivity?.let{a->a.runOnUiThread{
   if(Build.VERSION.SDK_INT>=27){a.setShowWhenLocked(on);a.setTurnScreenOn(on)}
   else {
    val flags=android.view.WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or android.view.WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
    if(on)a.window.addFlags(flags) else a.window.clearFlags(flags)
   }
   if(hide)a.moveTaskToBack(true)
  }}
 }
}

