package app.voltvision.charging

import android.graphics.*
import android.util.Base64
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.ViewGroupManager
import com.facebook.react.uimanager.annotations.ReactProp
import com.facebook.react.views.view.ReactViewGroup
import kotlin.math.*

class SpatialManager : ViewGroupManager<SpatialView>() {
    override fun getName() = "RizzSpatial"
    override fun createViewInstance(context: ThemedReactContext) = SpatialView(context)
    @ReactProp(name="field") fun field(view: SpatialView, value: String?) = view.setDepth(value)
    @ReactProp(name="leanX") fun leanX(view: SpatialView, value: Float) { view.dx=value; view.invalidate() }
    @ReactProp(name="leanY") fun leanY(view: SpatialView, value: Float) { view.dy=value; view.invalidate() }
}

// Capture one settled, cover-cropped image. Only the vertex buffer changes on tilt.
class SpatialView(context: ThemedReactContext) : ReactViewGroup(context) {
    private val cols=36
    private val rows=64
    private val paint=Paint(Paint.FILTER_BITMAP_FLAG)
    private val z=FloatArray((cols+1)*(rows+1))
    private val vertices=FloatArray(z.size*2)
    private var frame:Bitmap?=null
    private var field:String?=null
    private var fallback=false
    var dx=0f
    var dy=0f

    fun setDepth(value:String?) {
        if (field==value) return
        field=value
        frame=null
        fallback=false
        invalidate()
    }
    override fun onSizeChanged(w:Int,h:Int,oldw:Int,oldh:Int) {
        super.onSizeChanged(w,h,oldw,oldh)
        frame=null
    }
    override fun onDetachedFromWindow() {
        frame=null
        super.onDetachedFromWindow()
    }
    private fun prepare(image:Bitmap, data:String) {
        val parts=data.split(':',limit=2)
        val aspect=parts[0].toFloatOrNull() ?: 1f
        val map=if(parts.size==2) Base64.decode(parts[1],Base64.DEFAULT) else null
        val ratio=width.toFloat()/height/aspect
        // A small sample grid keeps personal images on device. Estimate saliency
        // from colour difference to the border and local contrast, once per image.
        val samples=if(map==null) IntArray(z.size) else null
        var red=0f
        var green=0f
        var blue=0f
        if(samples!=null){
            val small=Bitmap.createScaledBitmap(image,cols+1,rows+1,true)
            small.getPixels(samples,0,cols+1,0,0,cols+1,rows+1)
            var count=0
            for (j in 0..rows) for(i in 0..cols) {
                if(i!=0 && i!=cols && j!=0 && j!=rows) continue
                val color=samples[j*(cols+1)+i]
                red+=Color.red(color)
                green+=Color.green(color)
                blue+=Color.blue(color)
                count++
            }
            red/=count.toFloat()
            green/=count.toFloat()
            blue/=count.toFloat()
        }
        var k=0
        for (j in 0..rows) for(i in 0..cols) {
            val x=i.toFloat()/cols
            val y=j.toFloat()/rows
            val depth=if(map!=null && map.size==z.size) {
                val u=((.5f+(x-.5f)*min(1f,ratio))*cols).roundToInt()
                val v=((.5f+(y-.5f)*min(1f,1f/ratio))*rows).roundToInt()
                (map[v*(cols+1)+u].toInt() and 255)/255f
            } else {
                // Photographic cues only. These are not metric depth measurements.
                val focus=exp(-10f*((x-.5f).pow(2)+(y-.48f).pow(2)))
                val c=samples?.get(k) ?: Color.BLACK
                val delta=(abs(Color.red(c)-red)+abs(Color.green(c)-green)+abs(Color.blue(c)-blue))/360f
                val neighbor=samples?.get(if(i==0) k+1 else k-1) ?: c
                val contrast=abs(Color.green(c)-Color.green(neighbor))/100f
                .35f*focus+.29f*y+.26f*min(1f,delta)+.10f*min(1f,contrast)
            }
            z[k++]=depth
        }
        // Smooth discontinuities to prevent folds along high contrast depth boundaries.
        repeat(3) {
            val src=z.clone()
            for(j in 1 until rows) for(i in 1 until cols) {
                val p=j*(cols+1)+i
                z[p]=(src[p]*4+src[p-1]+src[p+1]+src[p-cols-1]+src[p+cols+1])/8
            }
        }
        frame=image
    }
    override fun dispatchDraw(canvas: Canvas) {
        val data=field
        if(data==null || fallback || width<2 || height<2 || childCount==0) {
            super.dispatchDraw(canvas)
            return
        }
        if(frame==null) {
            try {
                val scale=min(1.0,sqrt(2400000.0/(width.toDouble()*height)))
                val image=Bitmap.createBitmap((width*scale).roundToInt(),(height*scale).roundToInt(),Bitmap.Config.ARGB_8888)
                val offscreen=Canvas(image)
                offscreen.scale(image.width.toFloat()/width,image.height.toFloat()/height)
                super.dispatchDraw(offscreen)
                if(image.getPixel(image.width/2,image.height/2) ushr 24==0) {
                    super.dispatchDraw(canvas)
                    return
                }
                prepare(image,data)
            } catch (_: RuntimeException) { fallback=true }
              catch (_: OutOfMemoryError) { fallback=true }
        }
        val image=frame ?: return super.dispatchDraw(canvas)
        val amount=min(width,height)*.032f
        var k=0
        for (j in 0..rows) for(i in 0..cols) {
            val offset=(z[k]-.5f)*amount
            vertices[2*k]=width*(i.toFloat()/cols*1.046f-.023f)+dx.coerceIn(-1f,1f)*offset
            vertices[2*k+1]=height*(j.toFloat()/rows*1.046f-.023f)+dy.coerceIn(-1f,1f)*offset
            k++
        }
        canvas.drawBitmapMesh(image,cols,rows,vertices,0,null,0,paint)
    }
}