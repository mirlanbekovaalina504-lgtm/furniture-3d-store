
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js'
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js'

type ProductViewerProps = {
  modelPath: string
  materialPath: string
  variant: number
}

export default function ProductViewer({
  modelPath,
  materialPath,
  variant,
}: ProductViewerProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let disposed = false
    let frameId = 0
    let model: THREE.Group | null = null

    const base = import.meta.env.BASE_URL

    const getUrl = (path: string) =>
      `${base}${path.replace(/^\/+/, '')}`

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#e9e5dd')

    const camera = new THREE.PerspectiveCamera(
      38,
      mount.clientWidth / mount.clientHeight,
      0.1,
      100
    )

    camera.position.set(4.2, 3, 5.8)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
    })

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    renderer.shadowMap.enabled = true

    mount.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.minDistance = 2.2
    controls.maxDistance = 10
    controls.target.set(0, 1.1, 0)

    scene.add(new THREE.HemisphereLight(0xffffff, 0x8d8170, 2.1))
    scene.add(new THREE.AmbientLight(0xffffff, 0.65))

    const light = new THREE.DirectionalLight(0xffffff, 3)
    light.position.set(4, 7, 5)
    light.castShadow = true
    scene.add(light)

    const fillLight = new THREE.DirectionalLight(0xffffff, 1.2)
    fillLight.position.set(-4, 3, -3)
    scene.add(fillLight)

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(5, 64),
      new THREE.MeshStandardMaterial({
        color: '#d9d3c9',
        roughness: 0.95,
      })
    )

    floor.rotation.x = -Math.PI / 2
    floor.position.y = -0.035
    floor.receiveShadow = true
    scene.add(floor)

    const grid = new THREE.GridHelper(
      10,
      20,
      0xc8c0b4,
      0xd5cec3
    )

    grid.position.y = -0.025
    scene.add(grid)

    const mtlLoader = new MTLLoader()

    mtlLoader.load(
      getUrl(materialPath),
      (materials) => {
        if (disposed) return

        materials.preload()

        const objLoader = new OBJLoader()
        objLoader.setMaterials(materials)

        objLoader.load(
          getUrl(modelPath),
          (object) => {
            if (disposed) return

            model = object

            const box = new THREE.Box3().setFromObject(object)
            const size = box.getSize(new THREE.Vector3())
            const center = box.getCenter(new THREE.Vector3())

            object.position.sub(center)
            object.position.y += size.y / 2

            object.scale.setScalar(
              2.8 / Math.max(size.x, size.y, size.z)
            )

            object.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                child.castShadow = true
                child.receiveShadow = true

                const mats = Array.isArray(child.material)
                  ? child.material
                  : [child.material]

                mats.forEach((mat) => {
                  if (
                    mat instanceof THREE.MeshStandardMaterial ||
                    mat instanceof THREE.MeshPhongMaterial
                  ) {
                    mat.side = THREE.DoubleSide
                    mat.color.set(
                      variant === 1 ? '#76533b' : '#d5b99a'
                    )
                  }
                })
              }
            })

            scene.add(object)
            setError('')
          },
          undefined,
          () => {
            if (!disposed) {
              setError('Не удалось загрузить OBJ-модель.')
            }
          }
        )
      },
      undefined,
      () => {
        if (!disposed) {
          setError('Не удалось загрузить MTL-материалы.')
        }
      }
    )

    const resizeObserver = new ResizeObserver(() => {
      if (!mount) return

      camera.aspect =
        mount.clientWidth / mount.clientHeight

      camera.updateProjectionMatrix()

      renderer.setSize(
        mount.clientWidth,
        mount.clientHeight
      )
    })

    resizeObserver.observe(mount)

    const animate = () => {
      frameId = requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }

    animate()

    return () => {
      disposed = true

      cancelAnimationFrame(frameId)
      resizeObserver.disconnect()
      controls.dispose()

      if (model) {
        model.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.geometry.dispose()

            const mats = Array.isArray(child.material)
              ? child.material
              : [child.material]

            mats.forEach((mat) => mat.dispose())
          }
        })
      }

      floor.geometry.dispose()
      ;(floor.material as THREE.Material).dispose()

      grid.geometry.dispose()
      ;(grid.material as THREE.Material).dispose()

      renderer.dispose()

      if (renderer.domElement.parentElement === mount) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, [modelPath, materialPath, variant])

  return (
    <div className="viewer-frame">
      <div className="viewer-canvas" ref={mountRef} />

      {error && (
        <div className="viewer-error" role="alert">
          {error}
        </div>
      )}

      <div className="viewer-hint">
        <span>↗</span> DRAG TO ROTATE
      </div>

      <div className="viewer-badge">
        3D / 360°
      </div>
    </div>
  )
}
