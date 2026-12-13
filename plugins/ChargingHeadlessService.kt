package app.voltvision.charging
import android.content.Intent
import com.facebook.react.HeadlessJsTaskService
import com.facebook.react.bridge.Arguments
import com.facebook.react.jstasks.HeadlessJsTaskConfig
class ChargingHeadlessService: HeadlessJsTaskService(){
 override fun getTaskConfig(intent: Intent?)=HeadlessJsTaskConfig("ChargingEventTask",Arguments.createMap(),75000,true)
}
