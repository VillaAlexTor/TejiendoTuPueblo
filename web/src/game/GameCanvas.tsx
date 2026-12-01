import { useEffect, useRef } from "react";

export function GameCanvas() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!hostRef.current) return;

    let disposed = false;
    let destroyGame: (() => void) | undefined;

    void import("phaser").then(({ default: Phaser }) => {
      if (disposed || !hostRef.current) return;

      class AmbientScene extends Phaser.Scene {
        private threads?: Phaser.GameObjects.Graphics;

        constructor() {
          super("ambient");
        }

        create() {
          this.cameras.main.setBackgroundColor("rgba(0,0,0,0)");
          this.threads = this.add.graphics();
          this.drawThreads();

          this.scale.on("resize", this.drawThreads, this);
          this.tweens.add({
            targets: this.threads,
            alpha: { from: 0.58, to: 0.86 },
            duration: 2200,
            yoyo: true,
            repeat: -1,
            ease: "Sine.inOut",
          });
        }

        private drawThreads = () => {
          const graphics = this.threads;
          if (!graphics) return;

          const width = this.scale.width;
          const height = this.scale.height;
          graphics.clear();

          const colors = [0xd6247a, 0x1fb5a8, 0xf4a81d];
          colors.forEach((color, index) => {
            const offset = (index - 1) * Math.min(width, height) * 0.08;
            graphics.lineStyle(Math.max(5, width * 0.005), color, 0.56);
            const path = new Phaser.Curves.Spline([
              new Phaser.Math.Vector2(-40, height * 0.72 + offset),
              new Phaser.Math.Vector2(
                width * 0.25,
                height * 0.45 - offset * 0.25,
              ),
              new Phaser.Math.Vector2(
                width * 0.52,
                height * 0.64 + offset * 0.2,
              ),
              new Phaser.Math.Vector2(width + 40, height * 0.34 - offset),
            ]);
            path.draw(graphics, 64);
          });

          const nodeRadius = Math.max(8, width * 0.008);
          [
            [0.25, 0.48],
            [0.52, 0.63],
            [0.74, 0.47],
          ].forEach(([x, y], index) => {
            graphics.fillStyle(colors[index], 0.96);
            graphics.fillCircle(width * x, height * y, nodeRadius);
            graphics.lineStyle(3, 0xf6f3ff, 0.9);
            graphics.strokeCircle(width * x, height * y, nodeRadius + 4);
          });
        };
      }

      const game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: hostRef.current,
        transparent: true,
        scene: AmbientScene,
        scale: {
          mode: Phaser.Scale.RESIZE,
          width: "100%",
          height: "100%",
        },
        render: {
          antialias: true,
        },
      });

      destroyGame = () => game.destroy(true);
    });

    return () => {
      disposed = true;
      destroyGame?.();
    };
  }, []);

  return <div ref={hostRef} className="game-canvas" aria-hidden="true" />;
}
