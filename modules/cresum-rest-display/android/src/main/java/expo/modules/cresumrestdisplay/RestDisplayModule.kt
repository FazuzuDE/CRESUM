package expo.modules.cresumrestdisplay

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val CHANNEL_ID = "workout-rest-countdown"
private const val NOTIFICATION_ID = 1

class RestDisplayModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("CresumRestDisplay")

    AsyncFunction("show") { deadline: Double, title: String, nextExercise: String? ->
      appContext.reactContext?.let { show(it, deadline.toLong(), title, nextExercise) }
      Unit
    }

    AsyncFunction("hide") {
      appContext.reactContext?.getSystemService(NotificationManager::class.java)
        ?.cancel(CHANNEL_ID, NOTIFICATION_ID)
      Unit
    }
  }

  private fun show(context: Context, deadline: Long, title: String, nextExercise: String?) {
    // Older Android versions keep the existing completion alert.
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val notifications = context.getSystemService(NotificationManager::class.java) ?: return
    val remaining = deadline - System.currentTimeMillis()
    if (remaining <= 0 || !notifications.areNotificationsEnabled()) {
      notifications.cancel(CHANNEL_ID, NOTIFICATION_ID)
      return
    }
    notifications.createNotificationChannel(
      NotificationChannel(CHANNEL_ID, title, NotificationManager.IMPORTANCE_LOW).apply {
        setSound(null, null)
        enableVibration(false)
        setShowBadge(false)
        lockscreenVisibility = Notification.VISIBILITY_PRIVATE
      }
    )
    val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
    val openApp = launch?.let {
      PendingIntent.getActivity(
        context, 0, it, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
      )
    }
    fun countdown() = Notification.Builder(context, CHANNEL_ID)
      .setContentTitle(title)
      .setSmallIcon(R.drawable.cresum_rest_timer)
      .setContentIntent(openApp)
      .setWhen(deadline)
      .setShowWhen(true)
      .setUsesChronometer(true)
      .setChronometerCountDown(true)
      .setTimeoutAfter(remaining)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
    val notification = countdown().setVisibility(Notification.VISIBILITY_PRIVATE)
    if (nextExercise != null) {
      notification
        .setContentText(nextExercise)
        .setPublicVersion(countdown().setVisibility(Notification.VISIBILITY_PUBLIC).build())
    }
    notifications.notify(CHANNEL_ID, NOTIFICATION_ID, notification.build())
  }
}
