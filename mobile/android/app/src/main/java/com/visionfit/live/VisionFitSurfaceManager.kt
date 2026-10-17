package com.visionfit.live

import android.Manifest
import android.content.pm.PackageManager
import android.net.Uri
import android.view.KeyEvent
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.core.content.ContextCompat
import androidx.webkit.WebViewAssetLoader
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.events.RCTEventEmitter
import java.io.ByteArrayInputStream

private const val TRUSTED_HOST = "appassets.androidplatform.net"
private const val HOME = "https://appassets.androidplatform.net/assets/web/index.html"

class VisionFitWebView(private val reactContext: ThemedReactContext) : WebView(reactContext), LifecycleEventListener {
  private var disposed = false
  private fun trusted(uri: Uri): Boolean = uri.scheme == "https" && uri.host == TRUSTED_HOST && uri.path?.startsWith("/assets/web/") == true
  init {
    settings.javaScriptEnabled = true
    settings.domStorageEnabled = true
    settings.allowFileAccess = false
    settings.allowContentAccess = false
    settings.mediaPlaybackRequiresUserGesture = false
    settings.mixedContentMode = android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW
    setBackgroundColor(android.graphics.Color.rgb(13, 21, 19))
    isFocusable = true
    isFocusableInTouchMode = true
    val loader = WebViewAssetLoader.Builder().addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(reactContext)).build()
    webViewClient = object : WebViewClient() {
      override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
        if (trusted(request.url)) return loader.shouldInterceptRequest(request.url)
        return WebResourceResponse("text/plain", "UTF-8", 403, "Blocked", emptyMap(), ByteArrayInputStream(byteArrayOf()))
      }
      override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean = !trusted(request.url)
      override fun onPageFinished(view: WebView, url: String) {
        if (trusted(Uri.parse(url))) evaluateIfActive("document.documentElement.classList.add('native-tv');document.querySelector('[data-primary=true]')?.focus({preventScroll:true});")
      }
    }
    webChromeClient = object : WebChromeClient() {
      override fun onPermissionRequest(request: PermissionRequest) {
        post {
          if (disposed) return@post
          val origin = request.origin
          val allowed = origin.scheme == "https" && origin.host == TRUSTED_HOST && url == HOME
          val cameraGranted = ContextCompat.checkSelfPermission(reactContext, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED
          if (allowed && cameraGranted && request.resources.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) {
            request.grant(arrayOf(PermissionRequest.RESOURCE_VIDEO_CAPTURE))
          } else request.deny()
        }
      }
    }
    addJavascriptInterface(object {
      @JavascriptInterface fun postMessage(message: String) {
        if (message.length > 18000) return
        post {
          if (disposed || url != HOME) return@post
          val map = Arguments.createMap().apply { putString("message", message) }
          reactContext.getJSModule(RCTEventEmitter::class.java).receiveEvent(id, "topMessage", map)
        }
      }
    }, "VisionFitNative")
    reactContext.addLifecycleEventListener(this)
    loadUrl(HOME)
    requestFocus()
  }
  override fun dispatchKeyEvent(event: KeyEvent): Boolean {
    if (disposed) return false
    val key = when (event.keyCode) {
      KeyEvent.KEYCODE_DPAD_UP -> "ArrowUp"
      KeyEvent.KEYCODE_DPAD_DOWN -> "ArrowDown"
      KeyEvent.KEYCODE_DPAD_LEFT -> "ArrowLeft"
      KeyEvent.KEYCODE_DPAD_RIGHT -> "ArrowRight"
      KeyEvent.KEYCODE_DPAD_CENTER, KeyEvent.KEYCODE_ENTER -> "Enter"
      else -> null
    }
    if (key != null) {
      if (event.action == KeyEvent.ACTION_DOWN) {
        if (key == "Enter") evaluateIfActive("document.activeElement?.click();")
        else evaluateIfActive("document.dispatchEvent(new KeyboardEvent('keydown',{key:'$key',bubbles:true,cancelable:true}));")
      }
      return true
    }
    return super.dispatchKeyEvent(event)
  }
  fun evaluateIfActive(script: String) {
    if (!disposed) evaluateJavascript(script, null)
  }
  override fun onHostPause() {
    if (disposed) return
    evaluateIfActive("window.dispatchEvent(new Event('visionfit:background'));")
    onPause()
  }
  override fun onHostResume() { if (!disposed) onResume() }
  override fun onHostDestroy() { cleanup() }
  fun cleanup() {
    if (disposed) return
    disposed = true
    reactContext.removeLifecycleEventListener(this)
    removeJavascriptInterface("VisionFitNative")
    stopLoading()
    webChromeClient = null
    webViewClient = WebViewClient()
    (parent as? ViewGroup)?.removeView(this)
    destroy()
  }
}

class VisionFitSurfaceManager : SimpleViewManager<VisionFitWebView>() {
  override fun getName() = "VisionFitSurface"
  override fun createViewInstance(context: ThemedReactContext) = VisionFitWebView(context)
  override fun getCommandsMap(): MutableMap<String, Int> = mutableMapOf("evaluate" to 1)
  override fun receiveCommand(view: VisionFitWebView, commandId: Int, args: ReadableArray?) {
    if (commandId == 1) args?.getString(0)?.let { view.evaluateIfActive(it) }
  }
  override fun getExportedCustomDirectEventTypeConstants(): MutableMap<String, Any> = mutableMapOf("topMessage" to mapOf("registrationName" to "onMessage"))
  override fun onDropViewInstance(view: VisionFitWebView) { view.cleanup(); super.onDropViewInstance(view) }
}
