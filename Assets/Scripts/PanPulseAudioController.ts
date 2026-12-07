/**
 * PanPulseAudioController — Low-latency UI/step SFX & spatialized 5-second countdown ticks.
 *
 * Owns AudioComponent playback for:
 * - playClick(): tactile LowLatency UI click
 * - playGazeLock(): soft LowLatency gaze-dwell lock blip
 * - playStepComplete(): warm step/flip confirmation chime
 * - updateBurnTick(urgentPos, urgentSec, isLookingAway): 5-second rhythmic tick
 *   positioned at the urgent pan with SpatialAudio enabled.
 *
 * Does not manage cooking state or UI rendering.
 */

@component
export class PanPulseAudioController extends BaseScriptComponent {
  @ui.label('<span style="color: #60A5FA;">PanPulseAudioController – Spatial countdown & UI audio</span>')
  @ui.separator

  @ui.label('<span style="color: #60A5FA;">Settings</span>')
  @ui.group_start("Settings")
  @input
  @hint("Master volume for interactive UI and step cues (0-1)")
  @widget(new SliderWidget(0, 1, 0.05))
  uiVolume: number = 0.75

  @input
  @hint("Volume for the spatialized 5-second burn countdown tick (0-1)")
  @widget(new SliderWidget(0, 1, 0.05))
  tickVolume: number = 0.9

  @input
  @hint("Enable SpatialAudio directional attenuation on the urgent burner tick")
  enableSpatialAudio: boolean = true
  @ui.group_end

  private clickAudio: AudioComponent | null = null
  private lockAudio: AudioComponent | null = null
  private stepAudio: AudioComponent | null = null
  private burnTickAudio: AudioComponent | null = null
  private burnEmitterObj: SceneObject | null = null
  private lastTickSecond: number = -1
  private overdueTickTimer: number = 0
  private audioInitialized: boolean = false

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => {
      this.setupAudio()
    })
  }

  private setupAudio(): void {
    if (this.audioInitialized) {
      return
    }
    this.audioInitialized = true

    const clickTrack = requireAsset("../GeneratedSFX/UiClick.wav") as AudioTrackAsset
    const lockTrack = requireAsset("../GeneratedSFX/GazeLock.wav") as AudioTrackAsset
    const stepTrack = requireAsset("../GeneratedSFX/StepComplete.wav") as AudioTrackAsset
    const tickTrack = requireAsset("../GeneratedSFX/BurnTick.wav") as AudioTrackAsset

    this.clickAudio = this.createSfxComponent("UiClickAudio", clickTrack, this.uiVolume, false)
    this.lockAudio = this.createSfxComponent("GazeLockAudio", lockTrack, this.uiVolume * 0.8, false)
    this.stepAudio = this.createSfxComponent("StepCompleteAudio", stepTrack, this.uiVolume, false)

    this.burnEmitterObj = global.scene.createSceneObject("UrgentBurnAudioEmitter")
    this.burnEmitterObj.setParent(this.getSceneObject())
    this.burnTickAudio = this.burnEmitterObj.createComponent("Component.AudioComponent") as AudioComponent
    this.burnTickAudio.audioTrack = tickTrack
    this.burnTickAudio.volume = this.tickVolume
    this.burnTickAudio.playbackMode = Audio.PlaybackMode.LowLatency
    this.configureSpatialAudio(this.burnTickAudio, this.enableSpatialAudio)
  }

  private configureSpatialAudio(audio: AudioComponent, enabled: boolean): void {
    if (!audio.spatialAudio) {
      return
    }
    audio.spatialAudio.enabled = enabled
    audio.spatialAudio.positionEffect.enabled = enabled
    audio.spatialAudio.distanceEffect.enabled = enabled
    audio.spatialAudio.distanceEffect.minDistance = 35
    audio.spatialAudio.distanceEffect.maxDistance = 350
  }

  private createSfxComponent(
    name: string,
    track: AudioTrackAsset,
    volume: number,
    spatial: boolean
  ): AudioComponent {
    const obj = global.scene.createSceneObject(name)
    obj.setParent(this.getSceneObject())
    const audio = obj.createComponent("Component.AudioComponent") as AudioComponent
    audio.audioTrack = track
    audio.volume = volume
    audio.playbackMode = Audio.PlaybackMode.LowLatency
    if (audio.spatialAudio) {
      audio.spatialAudio.enabled = spatial
    }
    return audio
  }

  public playClick(): void {
    if (this.clickAudio && !isNull(this.clickAudio)) {
      this.clickAudio.volume = this.uiVolume
      this.clickAudio.play(1)
    }
  }

  public playGazeLock(): void {
    if (this.lockAudio && !isNull(this.lockAudio)) {
      this.lockAudio.volume = this.uiVolume * 0.8
      this.lockAudio.play(1)
    }
  }

  public playStepComplete(): void {
    if (this.stepAudio && !isNull(this.stepAudio)) {
      this.stepAudio.volume = this.uiVolume
      this.stepAudio.play(1)
    }
  }

  /**
   * Plays a spatialized rhythmic 1 Hz tick when an urgent pan has <= 5s
   * remaining and the user is looking away from it.
   */
  public updateBurnTick(
    urgentWorldPos: vec3 | null,
    secondsRemaining: number,
    isLookingAway: boolean,
    dtSec: number = 0,
    isOverdue: boolean = false
  ): boolean {
    if (urgentWorldPos && this.burnEmitterObj && !isNull(this.burnEmitterObj)) {
      this.burnEmitterObj.getTransform().setWorldPosition(urgentWorldPos)
    }

    if (!urgentWorldPos || !isLookingAway || secondsRemaining > 5.0 || secondsRemaining <= 0) {
      this.lastTickSecond = -1
      this.overdueTickTimer = 0
      return false
    }

    if (isOverdue) {
      let shouldTick = false
      if (this.lastTickSecond !== -99) {
        this.lastTickSecond = -99
        this.overdueTickTimer = 0
        shouldTick = true
      } else {
        this.overdueTickTimer += Math.max(0, dtSec)
        if (this.overdueTickTimer >= 1.0) {
          this.overdueTickTimer -= 1.0
          shouldTick = true
        }
      }
      if (shouldTick && this.burnTickAudio && !isNull(this.burnTickAudio)) {
        this.burnTickAudio.volume = this.tickVolume
        this.configureSpatialAudio(this.burnTickAudio, this.enableSpatialAudio)
        this.burnTickAudio.play(1)
        return true
      }
      return false
    }

    const currentSec = Math.ceil(secondsRemaining)
    if (currentSec !== this.lastTickSecond) {
      this.lastTickSecond = currentSec
      if (this.burnTickAudio && !isNull(this.burnTickAudio)) {
        this.burnTickAudio.volume = this.tickVolume
        this.configureSpatialAudio(this.burnTickAudio, this.enableSpatialAudio)
        this.burnTickAudio.play(1)
      }
      return true
    }
    return false
  }
}
