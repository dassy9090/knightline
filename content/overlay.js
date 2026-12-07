let overlayContainer = null,
  overlayShadow = null,
  svgElement = null,
  evalDisplayElement = null,
  boardResizeObserver = null;
const OVERLAY_SHADOW_CSS =
  "\n:host {\n  position: absolute;\n  top: 0;\n  left: 0;\n  width: 100%;\n  height: 100%;\n  pointer-events: none;\n  overflow: visible;\n}\n\nsvg {\n  position: absolute;\n  top: 0;\n  left: 0;\n  width: 100%;\n  height: 100%;\n  overflow: visible;\n  pointer-events: none;\n}\n\n._y6c {\n  stroke: rgba(255, 255, 255, 0.9);\n  stroke-width: 8;\n  stroke-linecap: round;\n  stroke-linejoin: round;\n  stroke-dasharray: 8, 16;\n  pointer-events: none;\n}\n\n._11m--s {\n  stroke: rgba(255, 165, 0, 0.75);\n}\n\n._vwv--a {\n  stroke: rgba(0, 140, 255, 0.75);\n}\n\n._1rm {\n  pointer-events: none;\n  opacity: 0;\n  animation: _in7 0.15s ease-out forwards;\n  rx: 2px;\n  ry: 2px;\n}\n\n._6xw {\n  fill: rgba(0, 200, 255, 0.3);\n}\n\n._y55 {\n  fill: rgba(0, 220, 255, 0.45);\n}\n\n._xzc {\n  animation: _7f4 1.2s ease-in-out infinite;\n}\n\n@keyframes _7f4 {\n  0%, 100% { opacity: 0.5; }\n  50% { opacity: 1; }\n}\n\n#_4fy {\n  position: absolute;\n  top: 8px;\n  right: 8px;\n  min-width: 45px;\n  padding: 6px 10px;\n  text-align: center;\n  background: rgba(0, 0, 0, 0.8);\n  border-radius: 4px;\n  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35), 0 1px 2px rgba(0, 0, 0, 0.2);\n  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;\n  font-size: 14px;\n  font-weight: 600;\n  letter-spacing: 0.02em;\n  color: #ffffff;\n  pointer-events: none;\n  z-index: 101;\n  transition: color 0.2s ease, background-color 0.2s ease, transform 0.15s ease-out;\n  animation: _gdk 0.2s ease-out;\n}\n\n#_4fy._g9h { color: #4ade80; }\n#_4fy._pkh { color: #f87171; }\n#_4fy._hdu { color: #fbbf24; }\n#_4fy._vlp { font-weight: 700; letter-spacing: 0.03em; }\n\n#_4fy._knh { background: rgba(50, 50, 50, 0.8); }\n#_4fy._knh::after {\n  content: '';\n  display: inline-block;\n  width: 10px;\n  height: 10px;\n  margin-left: 8px;\n  border: 2px solid transparent;\n  border-top-color: currentColor;\n  border-radius: 50%;\n  animation: _njp 0.8s linear infinite;\n}\n\n._xj3 {\n  position: absolute;\n  top: 50%;\n  left: 50%;\n  transform: translate(-50%, -50%);\n  padding: 10px 16px;\n  background: rgba(239, 68, 68, 0.9);\n  border-radius: 6px;\n  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;\n  font-size: 13px;\n  font-weight: 500;\n  color: #ffffff;\n  pointer-events: none;\n  z-index: 102;\n  animation: _ito 0.25s ease-out;\n}\n\n@keyframes _by3 {\n  from { opacity: 0; stroke-dashoffset: 100; }\n  to { opacity: 1; stroke-dashoffset: 0; }\n}\n\n@keyframes _in7 {\n  from { opacity: 0; transform: scale(0.9); }\n  to { opacity: 1; transform: scale(1); }\n}\n\n@keyframes _gdk {\n  from { opacity: 0; transform: translateY(-5px); }\n  to { opacity: 1; transform: translateY(0); }\n}\n\n@keyframes _ito {\n  from { opacity: 0; transform: translate(-50%, -50%) scale(0.9); }\n  to { opacity: 1; transform: translate(-50%, -50%) scale(1); }\n}\n\n@keyframes _njp {\n  from { transform: rotate(0deg); }\n  to { transform: rotate(360deg); }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  ._y6c, ._1rm, ._xzc, #_4fy, ._xj3 {\n    animation: none;\n    transition: none;\n  }\n  #_4fy._knh::after {\n    animation: none;\n    display: none;\n  }\n}\n\n@media (prefers-contrast: high) {\n  ._y6c {\n    stroke: rgba(255, 255, 255, 1);\n    stroke-width: 12;\n    filter: drop-shadow(0 0 4px rgba(0, 0, 0, 0.8));\n  }\n  ._1rm {\n    stroke: rgba(0, 255, 255, 0.9);\n    stroke-width: 3;\n  }\n  #_4fy {\n    background: rgba(0, 0, 0, 0.95);\n    border: 1px solid rgba(255, 255, 255, 0.3);\n  }\n}\n\n:host-context(.board-dark) ._y6c,\n:host-context([data-theme=\"dark\"]) ._y6c {\n  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.4));\n}\n\n@keyframes _d3q {\n  0%, 100% { opacity: 1; transform: scale(1); }\n  50% { opacity: 0.5; transform: scale(0.8); }\n}\n\n@keyframes _zmq {\n  0% { transform: rotate(0deg); }\n  100% { transform: rotate(360deg); }\n}\n\n@keyframes _ru6 {\n  0% { stroke-dashoffset: 30; }\n  100% { stroke-dashoffset: 0; }\n}\n\n@keyframes _rkc {\n  0%, 100% { opacity: 0.9; filter: url(#_smc); }\n  50% { opacity: 1; filter: url(#_3oi); }\n}\n\n@keyframes _5rw {\n  0%, 100% { opacity: 0.4; }\n  50% { opacity: 0.7; }\n}\n\n._gfq { animation: _rkc 1.5s ease-in-out infinite; }\n._ru6 { animation: _ru6 0.8s linear infinite; }\n._9ef { animation: _5rw 1.5s ease-in-out infinite; }\n";
let currentArrow = null,
  currentHighlights = [],
  isOverlayVisible = true,
  currentEvaluation = null;
const ARROW_COLOR = "rgba(0, 220, 255, 0.95)",
  ARROW_COLOR_GLOW = "rgba(0, 220, 255, 0.5)",
  ARROW_COLOR_INNER = "rgba(180, 240, 255, 0.8)",
  ARROW_WIDTH = 10,
  ARROW_HEAD_SIZE = 24,
  HIGHLIGHT_COLOR_SOURCE = "rgba(0, 200, 255, 0.3)",
  HIGHLIGHT_COLOR_DESTINATION = "rgba(0, 220, 255, 0.45)",
  ARROW_COLOR_WEAK = "rgba(255, 165, 0, 0.9)",
  HIGHLIGHT_COLOR_SOURCE_WEAK = "rgba(255, 165, 0, 0.3)",
  HIGHLIGHT_COLOR_DESTINATION_WEAK = "rgba(255, 165, 0, 0.45)",
  HIGHLIGHT_BORDER_WEAK = "rgba(255, 165, 0, 0.6)",
  EVAL_BACKGROUND_COLOR = "rgba(0, 0, 0, 0.75)",
  EVAL_TEXT_COLOR = "#ffffff",
  EVAL_POSITIVE_COLOR = "#4ade80",
  EVAL_NEGATIVE_COLOR = "#f87171",
  EVAL_NEUTRAL_COLOR = "#fbbf24",
  EVAL_FONT_SIZE = 14,
  EVAL_PADDING = 6,
  PROMOTION_INDICATOR_SIZE = 24,
  PROMOTION_BACKGROUND = "rgba(255, 255, 255, 0.95)",
  PROMOTION_BORDER = "rgba(0, 220, 255, 0.9)",
  _qlogo =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAYAAADDPmHLAAAAAXNSR0IArs4c6QAAAHhlWElmTU0AKgAAAAgABAEaAAUAAAABAAAAPgEbAAUAAAABAAAARgEoAAMAAAABAAIAAIdpAAQAAAABAAAATgAAAAAAAABIAAAAAQAAAEgAAAABAAOgAQADAAAAAQABAACgAgAEAAAAAQAAAICgAwAEAAAAAQAAAIAAAAAAewEwQAAAAAlwSFlzAAALEwAACxMBAJqcGAAAQABJREFUeAHtfQmYZVV17rrzVHVrnrq6eqTnplvmBgRFASEq4NAmxOSpL5G8R0QBEyb1pY1fRI0RAjFfHomRGIlBgvoBigFUaOhuGmloaHoeqqtrHu+tO8/3/f/a51QXyFM/g1Xnvseuuvecu8/e+5yz19pr3nuLvJne7IE3e+D/3x5wOe3Vb3j4hu66ZeF3V93llSLulDstP9//yOHHH9jyQMFpz/qrnufmbZ++0NcSuMDjdkXdZc9AbqL4n7dfcPuhX1VvLq87CgH+/Lk//91QV+RvGprD3ZVKVdxej7iKLkmMxp+MH0l+7M7L7zw+l53zm97rmgev7+pYH/l6qNn/Pn9dQKpVt/g9HknGkonEcOorXzntq19E29XftP03sp5jEOCzz936fneP7/50IuPd/a0XZWLfmAQbgrL63WtkxaUrJD2S2Z3rzb3zjsvumHojO+CNbuva715bFz018uNoT/T83qePy54H9khmMitNq5rltA9vkJaeJsn1Ff/8r067/atv9L1/k/Y8v0mlN7rOzY/f3FC30P+g2+Nq+f4nfiD7v7tXcsNZiR2Yklce3SuBhpAsuXBpZ7lYymz7h21PvdH3fyPbu+i2i66t7wl//OXv7ZWHbnhEpl+JSWYgJQM/H5DenX2y8m0rpaGl/pxzrzr//q33bo2/kff+Tdpy/yaV3ug6gfbAhYHm8LKDjx6QwWf7JRQNicvvEnfQI37xyXPf2Cmp0ZT4o/73X3PNGb43+v5vVHubv7vZE4z4fz8XK8j2r+8Qd07EhXcQv1uCkaBMH4zJC/ftkrrmcEOoOfCeN+q+/5V2HIEAbq93aRFgPfbCCfG4POJ2u8EgXfhUxePzSCGWk8QgBotfOnPnr4v+V174t1l3cW5x0Bf2tceGpiUNhPUGvOD/FX0PvI74vT4ZPjAi2WJOKv7Kit/ms/y6bTsCAcrFYqpSKYu/MSCVSgXDRv+tL+gCQAhf2C+uSjXvHYk7VhvIx/OlarWaizRExO3HyIcg63LjZfBxuVxSLlck2BySkrsipWJp+tcF0m+znPe32fiv23Y2ln3OO+0rbnjvBt/+B/dKYbIg3qBXOy2Xycuyty6VplOaJTuWff6fb34oObvdj37zo42NKxvXRJoip1XTpd4vnvXlR2df37x5s2fd59b9oYTl0rIUm12eKrofZKbKD1CNfwopHaoll8tT8pTc056c56mjz/d+896P3QtCfjLd9MxNm/wtno3T46kDMiL77v7Q3eP21bs/eXf+M5d85tmWJa2rVr1rtey+7wWpi0aAyAB+vizVsMi6K9ZJIVuUcrb4lF1vPo94eUck15Z9n78vtDB89cuP7Jatd26VVF9SR/6SS5bIxbe+EyMnkorvTV2cmigf7jolcHo4Gt5U9FY2lbzlDZAXekINYSknS1KKFx8qjBb/4ovnf3E33sx1696bvxHtqf9YsVCWbDonpXJJqqAy1SpenYqYC19VfPDTDUB5oHoGw2F8gpIdSD809Vj8QwTsDU/csCzYE7nFV+/6SLAh4M+nSyIl1xiQ5WC1WHk+m8juSIwlnq0UKl2tG1ufdFcl9OTfbpW997+C9l0SXVovF/zJJln7nrUyPZT+6eS22GX3/Mk9xfnufacggFz/4+u7Ij113/O1ejaloDb9ANrA+MvDcvW3r5bucxfL+MHRgUAksMMXDZznDbu6w+GAFFNFiR2fluE9ozJ+bFx6zlwkS962VMqZUqoaL/1dKVeKeZb4vjywfVB2fn27ZGJZqZarUi6BzZDVMAHoSgR4DoZImcMb8cnZf7xJ1gNY2RPZv6qWyyl3q/tGV723rf+Zfjnx7AlpXdomHWs6pGlpg/jrfWizIIVELp6Jlw6k4pmN3WvbQ/HeuHzryn+VUEdEPvytq6V9UaNkR/OHp/pS7/naxV9zhEHIESyAfX/nZXcOf/iuD7+r6+0d99Yvbnpf5/oOGd01KJN9Mek4Y6E0LmpZ6PO6No/uH5H+3YMyundEYgcnJdGflEKyoIB9MbBLlr5zuZz7p+fVda7pvCWfzUs+R4l8m4ztHIZQBkCBL3PAmy8ewAeIBIoIMD5B3qgUy/L0HVule9NC8bV4PhMOhyQ1kpBtX35S9v3HPinnyuKFZO8DooS76qRxeZN0nNohi05f1Ni9YcGm+o565ffTw3i2TEF6lvVIcGFQxkemd2QP5n/vb9/7tyf4zk5IjkEAdsZ9n7wvcf2zn/43ryfwvqaeRkBHZKpvUtw+l6T6E/Lwlx6X/h39UkyDnwJwHgDL7XWLF2RbcKT18MjDh2Xw+QG5+PPvAjIsk2rOJaUsynvcsrCzWdYsa9e6ZVCCCtg+EcHt9ojP55aAzyuHT0zJ/sODUgHPJvL4oJIefbpXfvr5x2X6WEL8Pp94QrBQ4tnKmYrED8dlcv+kHH3kiOwM75QFpy+Qi266SNrXtUtiJCkV3KduQb0Kg9lk/ptOAj773FEIwAfyFdzjAn5d116n0nMMFIA89Ol/2Cq9jx0TXygA/uyWKFhAd0eDrAVA0/mKPPKzPVIPvl3CyMxNFOS5f9gui85bJB4AnqOaEnh3e1TeuekUSUMWKIINlEolIAEpApHAJQG/VxLpvOw7WAFigSp4wCGBI7u++bwkjiYlHPFLHe4bz+SkCfciAqbzRcgVFUNZUHbomQF50vukfOie35NY37RSpoYFDeIpu8VTkVG+o5OS4xDA6/IOV4qVXKSjPugGP04OgYwmsjJ1OAZK4JXF3U3y/ovXS13IDwBWoU7lZXwaejWAGA37JFqPETs4JdnxjGSmsxJqCoOvAwksIW9iKim79xxXgJPCGAQgsaFu4Jah0SQEQUNZKBCSCvAZvFDrulvrtd50NifhgEfqAn5prguiJp4DSDAST0PA9Eq8NybZZA71EopIjZ1R+DTc1WrCPeIk4PNZHIcA1RPV8erySizYEuryhbyShEElH8+hY0myIVrDuFIuFOTw4LjE0MlV2A86OtqVDfB6kCwBgMylCooAkdY6gYnZCHgc1RzUEADdLqiZ6ABeqiKTGiH/VTYExSEysF4hXQDLKWK0u9CuS/KFksoL1BhwO9QDK0I9PxAkgPYzzCF7AFVKDAMBgChhCIHgNplqoTrmNARwhCFodqcc/cHRBIwkw/5GL6Rrv0r6xWRZXAAsgRdPpOXAkWGZiGekRHWOQMQ1H6iFCniaA0kfPLwEVc0FAFDeJ1AIYLIDJgLO/Jl8tk1BkNWJSCznBZWp5ipShN5OFsFrebAOtkXyr3XYFjLI6/UeKOSB50/SVUmPpcULqhRoCYBalWPjh8uOc2Q5DgEeeOCBMgS0/kCdX4KNQYx28Gmoe2pWJQxACeAlwMf8EYhBADmIEVgowdQDACkgUW5816ic+NlxKUzltLTbBT5MBLDfGu1pIuTwz2wPhzP+qVn0PdEnAz/tV4HQDYpAiJeoQqK8hUdWAwYJ0ISWoRGrAuTLgUIRiQNRIEC+NLLiky2pmQoOOXEcC2C/VPLVPm+TTyLtEZk4MI6RlJoZbQSUdjS+FH6AiyIAVLyJqbQcAf8HCoBce+WZO5/EyKwA6BiRyCOFUP4OQLING/68JxPzqElUMdpz41l59PqHUN4lPtjwoUfIwEQSCFZWwdIFZHptIkqyFd4jNQ7ZBeyjqb1RiMzVTLV/i2whMXJUciQCwIrW64XAV98VlQoEvenBaahdJ8Flk1obhOT5fkjw+WIJPFrRQ2UCP5AgAG8c1UQvgNrI4AxSEJLzCnm4cv4ZgPAOAZQN++lwBBvBOVvjrYk8FPQIYy+Ar+A3t9Iy2giusawL5CE+NCUwREGbicCP4YMcUzquZRz25UgEkFyx31sNSBTSMwEW74cqCB5rAI4e1oTxhlMjxbukrTGMqBu3dLY2SFM0LC0wDTc31UFt86sAh4IAOPSwibjyarZit2TOcB33WAChsb05AoAb+SKVLcjYZIrVlfznkW/oB1GECc9BROLDaAa+eJ8jYzAoVaShs1FCfmgK1exxLe6wL0ciQDVf7s1ncpVwaxjEQGT86BSMLmXtYI48Sx7TrqTUHoun5L0XrlfA0KBDaZ2WmiRI8LHeQZhpYdQBdcjCggdhTG3+NhC1EYu6VGndwQfyJMg+RjluVIH+HkaGsScYIk+kU1aBei6tg2p4Ul6lj4Ejf/zwuCIFtZAK8wqVAb2Xw74ciQDg2s1FV6Vc11nv9oC0Tx2f0tHOQUbaq0eckhXAeyf9gxMSBxLkMVqXL+2Q1ha4YwG8DDyJQyNxIARlACaIj6h8cuSbXGvomh8cwFoSwFQ2QWQCIiCTkr5KE3gGiqFk6NqW/QVk4GluCibo6SKQyCONC5rQnmoGbeYGzvpWVuakR/rc0zduDHT5/tUHo2u6NyE+SPeZWEay8Sz0cj6u9rY+MkcspfFx2AleQKDF4GQGwhpVQphrAXRK/JQPjJ3fAr412l/1zjqKbbDjDjzFh6Sd1EaRBkjA0Z0tQruYzkuCquHJRzFPxXpIRdgg8nheyh7pEwmpwnQdaff/9Rd2bnmHKeGcb3toOOKJrvnf1/iiqxu+E24Lr9uBkKqn/+4ZBIFQ54abFoDkiI+Cp3dhhLPvKYjHoK7tPjQCoGRlDLaBobGEZKA6hqHDM41PJgBIjlbyadThl50IsFk/7eyKYoCxL3DkJ8BKUgD4ZDKrnyQoTbpQlFDQB/4OvwCbwbMkUSYLMzaflwmOZzmx6wQcSUlZdfEpAWDMOWdcfNm3tv37E44JanEUCwit9J7jbvJd2PtUrzz7jR3iq7hlGZxC55+xUv5z234ZGgdwwcuHQBEorVPaPgRnEYVzP7QGQqJvNCbHwBKe2OGT1sYIJHqvCoRR2PEJGBUaUf4X4Q7WACAq34dgkcyWJD6Zk0mYoWMYzfk8wVmFSdiryMgGxnGN7IXyBBGMJgIiWDjol9+7/EzZfeC4PLe3X175wSvSc/YiWf++U1e7O2KXAjceVAxxwJejEMAV9l7mCrrkpYf3SDlVkcXwn//Be8/WjqcET+Ckc0XZA98/nTskCRyhCgQem/1y6ScukWMv9kkvPHh9Q3GhFOmHYaahLiTt8Au0wrsXgc2ANH42NyBhyKPNCQB7bDItk0CyHIS5KkhQsA1RyW9fJss3LZdn/2mHFMZzeBY3rIJl6QXCEZloF+Dz8UPBsBsu4XVLT4Mgmpc9+4dkz0N7ZdVVq6USKl+M4m8iwOshvz/s3ZhP5WV0P0zmANyirlYAIikDo3DuwOuGLIzmkCyFFzALJw3JbR/89DTP0ojfsCAq6z94qpzyvlUy3R+Xvh0ngAjHZeQVmI5hTIqBhB8BpNcsaZXFbfWognFL6KHhSdx3X+8YKExZCqAyvjqfdJ+2UJYiwGQJQtKalzRJEAado88ckRPDx0EtwJbQVkN9GFoDjUXwW4A10FNIFfKFl4+p97Gnq0VeOTQscQiyGRiq/CHvutd79/nKcxIFcCFqtrOQKEgukYMABWPKdFIOH4f6h9Fl9GzwcQCrAS7ZRgaJQi7IgDSfAHBBvaUI3p8BALKC+h1+Wb15rax936kIGonJ0aeOyQv/sguu4qycGJmWKMK0tU02iP9+yg7wHyAKXc78/TNk1WWrpGVFs8AcIUUgRA4OKH/BJz7wfauKBKEettSjHVAiUpBUzrTFdlMIRjnUC9kkCTM22FMOlCADBGxsjLYiTtEPk7cj5ABHIQCkfE8ln4f93+jqlOIDfrh90a8EMIVAWu/4oWnWi5FG7yAhSA0hdiIuQwdGpWV9sxTBKqoAHEuGFteLCdJ8ERZBmGlB2p87MKSDjm2RhlPC5/04epdfcIp0vKVDskDECpw6ZRecSmg/OZaUiYPjGjbGyvQbEPimDTaCTACfyiD9FQHEJgS8FdVEVI2k+1pKgeDZwKIHxBEIwH51Sqrm6eBHByofBTASqawMYrQODU+DLMMjSHKNxH62Ux3MrG4yepDkSqokT39tq5TGyzD7NkgkFJIwrmeHUvLY/3oUUcVp9SpqXQJeP/gFDqLCBNp3lV3yBCKPxvdMaGBoCOFgdZF68Vd8sv3vt0vsGKyS8A+obACBkC5jPhdur4jENkugRCeGY3JiNC5T8F6SXdCbSU0GiFCJp+OzX0EfZ76+nEQBqhh9cU/Yq7F2pWmS3ZKkoVqVYZAxXjiOLpOom5chGFIm6ITpdnAcrleQ5NGfD8n3/+d/yEaQfhiSZPzQuOz94T6ElCXFD+GPYWCrFzVLE0g33clskCQ7idi9Q/2TGjyShP3hQbSx+rK10n36Aikm8rL/0X0ysHMAdgm/OpjqQz5EBVm+BcVMCzvxeHzGgnolPbBql9Vq6IXHMoTyiElPn7HljNzD8rD1JvN7cBICSDVfOVDX1fiOpqUtkjrRBwSA3b2e8XcKJR1hBDw/ygpwJEqs6mmRJIwvCQhhdBsnjk3LU3/9lKpmVRAVxgr4MFrpzOlBqNlSCItGiQDrAOmnQakVrucs5InjoDgcqWUg4EvffkFe+s4Lli2CbQD4GML0ObRGwkYWoBRp/hWSaibG85KKkaWkEEzCKORm3LOhOSq5yeyQk7yCTmIB4s96fxis+uS031kPl2xFUpmiDE0mMYoYhWNGCo/2OfGCg9gP8roesYFtcAC1wBEUgNoXgEcvBItgAOyW8gHnAjRDil/Z0wwVEnwbgNT6QCAiU6VcluXdDcKRTRcyVTlaIYNow4e26OLlfcLIa4fjiWYHJSB4hhkZAI9oP1sR9xiHYSoNykIhctUlKySEeEZ/zvXj+R3zr767oyhAbqj0s1xr5uVV71q1Yflj++XQjw6h83wgz5g/AcAzoEMRAO/ATsdPJFIDWAgRon36qg7ZuGaxPLrtANzCFXn7mafIKwf6UM4NPz6sg6AOPgp6rKA19aBnpAjAE9m4ol2dRhTwqOuTlB88MQHqUYbqiNg+VqFEp20AeZBj4aa2ozQJDzYylVLHUwECZ8+Fi2T1+6GNjKWGciOV77AJpyRHUYA7PnRHthgv/VmxWMm/83OXyKkf3ijeBj9Ic15Jrw19djv/9aPdb7EExAcCvDqa6RFsQjROfcQL5PBKK2SFIGQAiAAKMgM2gu7khzClVtEGdtCCKJ4m2AJCGPV0E1P1w5lqIwbg+AY28pzPQ9KvSIEMImc2XxBXxCNrr14r77r9cgSHeiU1Wfiz23/n9pmpZE5AAkdRAHbIX2764uM377ztv7ujrrvefsvbWjZevVEm94zJjnuelcwoZvYAgByA6q3HUYHBvtfeRBAnnDUm8gcjGEjAxN92IgV59ai1r1hHFDVtU9ZQGOs91GiEa5Q59G6maesBCHTzoUbhrfPIeZ96uyy+YJE0rmxCeFkxXx0t3/TX53zJUaOfb+woCmCBQL58zhf/LX0kfW5+rPj3TQsaEm+5ap1EYI4lEJR/EzBwYxmzK4GE3sebaNQOqAD5NUk4bf8GXDpGFXD8reVZZ9ZVHeL6AKzDEQ00AFTVWIS2eVQgsw6Bj/oaA8Briim8v6njjfpl4wc3SPvSpqKMl75X6su+8/Yz/+oubd5hX46jAHb/3PXeuw7j/E//YvdtUU/E8wcKK2RMI9Dy4PFJOH+gVkHAC+BIqyFDvgghjm4TA8ifBCbItEWq1a1LqV0bIxYZYBIVNAGYLM81fXjG2B9NLAoBAXO/lfwQMUjyKUtUoKISWWjCyEPlQ0nURDk8TyVR3Pb5Vbd/wDTizG/HIoDdXejHIx4AOtwWwbTqIRXMjg3HAVRSAGNcUdUQBcn3j8BoRJ2e1ODbj+ySTC6PckASABDF1X6vYLWQgsAiTihQyV5IZVCXzibCm8IhAUskGZxgaFhFWYRqAJpLBMNFFkAqwYrJeQDeOkQGjxaPmlznfjseAQpTrh+mWnKfPe+6871F6OlDO4cARAR7sNPR8wSSjkxACv4i9cnzEvX1BBw8RBIdyCxoAWkGHCzIZB9ZZuYHm6cmwCwU0PtgSvisxGrURHgPEhNqCu2nd8iFN16o5utitvLYrOKOPLVf3ZEPZz/ULbtv+ap/oe+Gqd6Y+4GrYUSfLsgp0OcXI2iUo5OqGk3FBah6NObwnPyYBhiSdCXXQBAeFcZsWGUAPZkBuQIcPcIjjThEIlICAtg2QBHgZDe8ThlDZwtBSxjDtLASXMfvvftKCH+Lq7nB3L9NbZ/8mBPWALD78fWOjqcAfOipP3r81ob73nEFLHYrzEvAEQQS0Ajdv1TiYh+U3M0AJ2k2gDSkuQStAGwaF8m3WUa/UIgt4VyTUecw3gFsU48aBANBphAXoJNFZkpaJzygTeABZh/D8YSmOJnUEwDiJEtj0y/Hr3M68PkKNYEA9+zaVbylcslIpDGyItCAhSFAARLg8xjgKoiV4cAhYDnq22BuXQ7TMC19tOT19k/IyPg0VEKwDZRRuPPNNeEXAYdzRQXGn1kJqIBRryKhwS4r30YZ85O/YO8H3+f9aO+PtmAuYlli5VTZcbOArFd41YEcriZSJVt5NgwDTfcZC9RUy+COwwOYhYvOr1QpfSPyFvS5CL99EKbgeph9OWOogzN6QdJdEN5oyCGq0HmoCgCP1tvzqPk46jlbBFAVCYgIMx9cRwGWYbj3VConcUw3L4PtNK9qkQYEjpSypRdqYfTjFWqDAvBB4R28r5ysfOqcD5/pP/405/sVFQEY3BGChY+zc0Nw+FA9HAHZbmE8ILQHlxsWOMzUJT9XRNBRTTR4TUKGsgdkk5xTxZtAoCljAVFV67MN0gheoz2CkUOcKgbTg7jhtDrnj86iyblaiBXufU3rjv1JRK6Z9NkXb7uzcUndpw785JD8+AuPS2oQa/HBUWMDzn6ZCoU/AI38WX3xHK+kAlYBuxyxwD7HKRIzjGYxIyuQRmKkz/zGT6UAaJx1iQSc/XvBjW+VU9+/QTL9qX/90savfMQ0hm+HJ0eFhf+qvlp9+pqtUudZ07yuec2ydyzH5IuCTGLyKJd2CQERdDYP2AB1fsbkU1KnBE/gESEIbh54Tr2fDIEjmh/NtzEEvw3CqFgIymFUPbqJGVHkgzyhdgMg2gp4+d7zN1fIgjMXSnY481j+aOGPnr3/2VctLcfmnJpqQgi0Ow98NbN5y+arl1yx6Ivh7vCnm1c26yWqY11cCQRHNdRYslwe8sFwLCXtcBMzjJxGHUUG1lKIExGsEW2RAh3dQAw9Ig9n1jkkfGRSSyBL6Md8gwKEznBHSANG00PJb8S2xz7JZ7SftxaONYUA7FDuG/Cpd9+4NSjeT+emMgAPgQiejNGoPgC1+jETvNpD4c14+Di/jyqinSx4Kx5oIxawFSMU7GyCWIJkHYgMikAQKLU+WEMKIeRasuLaWmvA56vVjBbAh7VTwONfQHt/GlPBAAu4fINy3lmnyKLuRoxQow4aZw4AhRFLQY7GIRXiILxRaKMQR5MvJX1DNSjYGWcTLXosS+pggG9YB81KDC5pwDpEAQidvJgFEmp5kVPs56ulY81RAHYuSH03j1ksIk3dP4qFms56y0I52uuFFG78ACuX96hP4MHHX5T1qxZKLoOJHkAEpRYKXELX0AGqevoLyEIezwCSJJxORBIOEVIRlsWCkVAx/dLUHJTQlA/L1eQkj1A0zj5G3FgHS9VaqkkEqHqqnRV0ej6ZVxhS9aM6loFFjtDyY4p4OxdlxrKwpPtrV3TI0OCoxOEbUNetBXhCnfGAyufxg2fAAUWGDOL6FQG0DMGK8Y+ypBYsoSHhKF/EvMFiEYtIBcWRs39/FULWJAK4fK72ki4CVQS8XTD4cFn2qsbeMWyM+j4l9mkYaXid07Qx6PWDUENrRCMDCTBFMuc8shyxim3gYD7MQj4RxfYnUBNgkVIGtgAEfsI03c5itZZqUQZgkHBHHp3OaWQclRHOEgIwiuDz1NmpoVMVpBZA4PtwTp5OAPKaAh3l9A9H1tF6rMsPoKgIYOGFObAmVEpiCB7ATEZFBBImkeYxQxnxAk1nXHMNJx3WVKo5BNj8tc1BeINb8uDRXIQJoNPVOymwcfUPQEcBwMmaBcwroIWQ5Jqygn3NlFA4zox9rWR9sVOIUHayT1mPiMRKjBBWCgC5IoeFKoGITRdcHsba8LWVag4BOld31mHN/8YiFmkoo/NJ4iMIt+bI1MkjHNdk5IBSGsEgHKkU7BgW/kuTjRVa0yCAiobMx4ctaqtWM35QFv0NKpODMIoHqavWVR27m8n/7d1rDgF8VV8T3K51uUQGK4gxft+lFICTPpQF4E1pECK4Mggnp5WQ1kAOXOaSfBuljj+QZgFYz02utmsqsIzREtgCKQDVR6xcTj4BlbKKWb9Yxs5Tjfi9LmOZstqohUPNIUCoKdQIE0AwO5WFBw4ePpB3ygBUxYgEBDIFQB45hTwIBxGhrMKbYoDC8xdgQzywAc5zItYMQlj1WISshkjANQlUTgBFoD0C6xq7q0FvK8vUUqo5BCh4Cu1cPj4b48LMmM0NYDM4lPzfkHmIahyZgBTX9Q1Bb9eNmwC42WsNzgCJwLU/M5mgEtozihYzuVrORgBQACIasSSjCIDfQU/NaQI1hwBej7+Fs3NTWGyBhJm8mFa5AnixggvAJMknQuSwjg+pgzpuXiUCoNBrYEso21nGHsCuIWYg2Rf01FgMiWREPhqNuDEk7wEaoAYqrVMjXzWHAB6/p5Ore7PTmTgHkIafHGbicNRz5HKWcBFGIK4qwsWizKSOk1BUsFqwteHEqyc/aAe64i/IClZhygAc/LwvBc4ctqJBQCA0AVen3V6tHGsOAdzeSpcbQX4ZLOBEgDHoIwgkyGNBCLXtAwko+WvABqgCWQBVQI5Qqvu/TmIx40YGUszgjTnhtwkU5QYT8AcAGWmSrsAoKX5XzZmDaw8BfK4FbmwozaVkaNCJYvGnIKdtA1IkywQQjUAatYM83V+AfmAkG/6/gAi8YF/UktQk0DUA7kw2Tuxz2xbAFcpZjPsZcHVx3PZNFmD132/tAJLbXcDy8Xks2sAFH3oHJ+Uf798uz+w+If1YJGIE7tkxRPP2Y7MGQoyeQqqHtOHb2K7rDdhPSKgSa04Odb1CLUABji+9bJWn5G97EoOgNDQ4YcNIyWCHEq/P3f3RLR8NWkVr4lBTvgAsJBkuuaud3EeY1jeOvk6sGJaCujc0xo04jbq39+go+D7lA2zrglU5ODWcLEAhaYOFvy3gk5IQyPzNI7PJ2wFrgwTWddsaQAQgQrF9IkQR9gYuBtm2ItrRfG4znUL9+NREqikEiCyINMHc05IYRDQOPIHU9i9962pZ2tUoT2zdh9U7IQgCOAs7W1RX50oezfUBrBZKk/Es6AI0BLINbZ03oOAiqyC0qUqaAhoDQGQwP7UKrY6MBuCCkGQ6tEHo9jCennp3uLwAl95EAPbXG54apBtBvtFpbM5Mb2AIEn44iBEOd6wX0T9ctpWkfNmCRmlEGBj3Iya/pquYw5mAttmA/WyUHWjRIzLxjxSASUUA5JaAUJwrSp2Awh9X/mC7uZEUtAyonqhA5EiCAriCPpc37F+CnzvxqYlUUxTAHamuwB48rhgWgeQopKcvAldwnotIAjAEIgFFtY/RujpSAdwSvYRIJOkzENYck8c6g9jhYwoOphKsixoZBMiyDTPNzEBZrYNohLGBLnAcrj3ERINQAruNcdooBNFTrKZr4lBTCODxcpVNrAeIHUSYyN9pBRzDQpGMCXQDIWAm1unitAoq4Qaw1EoIgHJ0KynX2uaLZagxHMeMY4AS4V5BzOwpSwD1WpswyxfApTOJU9D9WOWDwSeGOyAGEXaAlw+PymQcawtzl1AEpLgCYk1fm3UTB5/WFAL4/IHV3MGLAhctcE2NIXX3cl8AYwfkCl5YzBmIQEgT5BT+SqAWOnqJAtQBZ2EByyjpx6X2ppCcurxViiDxzEthdU+uPsoKZAUlyBiFLNgAhEouN9OK5elCmIXEtrlDGAXTsC+4xMHw/oVHey1L/IUCTsnYsmWLG5FAi/NwA2fR0USA9uZ66N5mYwjClvyc5Fh1eDw4RzyFOAZtzkB9FvDtd2OWPX+Aaw9SbsA/VvgqYvHonMSgcnL3kQyCPzgPsARhQsPFUJGGKOAH7BJ5IEEW/gDfAmxpXzOqYM0gwOiK0QaXT7rSo2ntbDjjdN4f+Ty9fhoDAKBxQggFOAKFgAUGaJwAR/TrOYNMdJBVHiMZOKSJlIEmZc43VOEB1/BvKAmOJUvADGNZORbBfEDdYRTxil3Y7axmLII1gwDBruACRN20xqEBYHt4BXR7axRCGlYNhxBob+PG/X8JeAUkTkgBKNQxT4Ft4Puqb4aVKcOgexEl9YAG1N2rdESzZ0zJbIt2Bq40SkujLkYFGYRbzIq3WhdsCfagSE2kmkEACckyd9Dlm+rFBlKQ1Onn5wTQLEYepXyOTiYigDH1GqASUCYczLAEU+p1vgFwUwPX0BYRCNxF89i0jTy2GZl+B0Yg8Tl0qhh+T2Oja91W3letGU2gZhAA/H8tR+TkEWwMCaBGIgEs4hzQ5eEJDNt0SwSYnTj6aRz6ZS9qA16phj3i0QgngSjpwLlBD6tlxTYuSYeVwMFy6BMgkmAFE6U2sBs4ak8A66lf9/DL+uV1K8xXpifgOrWItYC5nTwle87OYcenGPqNhyIQiQTcQBIinOZwtJJMc+lXA0iWev3ENtiImoy1NQqGMBDZpAWXWUY/VjP0MZBKRCgIQvBIgAWk4Rp2B2Qjm6uFVBMIQA0AI21NeiIt6WHE36FnW7FeL80wSSwpr1AA0LhECxHAwI9in3HdqrXPhsZrcGDmJwtrRcUCPaXBx+SaUoZCaJayHBOFhLB0IADlgMxEBjuGQkUNeVdc+/Vr60xJZ3/XBALETiu0eQO+JdMDCewmYgDejpU/Coj4ScEGQASgNs91gBkhZBYFYsebZeZnI4AR+GYBhTDGx9YQDB4YjYEqJkPKDVWw6szCGK4NSDMzVUFSijLkkbjKAb6u0Fr3wll3cexpTSBAsCO/wh/xN033TksF27lzHYBOIECa28NQBSQEgQI0DXO/QPJrG05cqXvmB8HAAT4rg8KdDXytg2Fu2iNemRVH7fKKHPpl2qFwiXWNdRFqL6OE0cDUgZhEYKL0RYNreDunp5pAAE/Yd5Yv5HWNH5xQ6bwBPv4OGIESWCeItnodwuh8RgKpPYC9roDEbCFY7RQyzLMTytqjWoFOlDA4hBL2CRABvUMT8Cx80fubOnoLIABWCIEsQjZAxBnbO6oX/CH/ufbtnHysDQTwus4uQ9efODKpAG7HSlz0AyQwN0BHK4BNgFID0BcihBTIZroYx/TrJdbhFaUCWsCUs0c8s8y2s1pqpoRdiiICVUGyiXpoJGQZ8b64JBGw6vbLJlQwRbWmM78cjwBYEcTv8rs2Uvib7udyb25Z2NEE3duYgO0RT2AGKY3jaIYzeTdVNdr1f0kisqDAjK9g9nDHJbIbgyVWGxZysTy9j0UgAFO9zk9EfCAEwaneSal4ZfV1373V8fMEHI8AHW/rWFb2l5cNHxqVPIIvSZK5EASjfrm1O234NgDpGdTRS4ASKkCGEliAAS4zXpts1DBHWg2VJhDITKhPb6CqgnYe82eqmRgBTkiJwCTMR6FJeAhswB10t4YXVhzvGXQ8Anj9rvXusCdwYje2gYcjJoIgkG6EgdEDmFMTsIEGrXEBbghBCsBRjGw6dlRGsAFG4NmJTJ8f65pqfKhm4GyusSk6l3RXMm0Xla3ydjM0QlEQ5JqEAXwoUA7tGcGKoR5XJVA5xy7n1KOjEeC2n/3Zen+z7xM0/Y68PKLevkb46+mzpwFIyS9hhT/OAtYp24SglUePHT2Br4GZgQUydd8A/rIKGN7PBgwa8BI9i6QCBrGYw2SXYQ1SmbKWIQWiEDJ5YELSiBL2RT3XfOapm88zdZz57VgE+NyuW66JLg8/E22re9vUvpjEjmCPXgzTjpaoTvagCsh1gjSUC+5Zxv/7EKChAxujlZYBAl9nDOvwJgAgMuLcfPSnERdwyskmFu4oUDGwyQG0fQaCzDShpWhZxEUgjur/QDQ+CTeqZtuJgWkZf2lU6htDq6NL6n76hec/+zkgyuviIZ9qPhONaY5Ln99168d9Xe57pqfSwae+8oxsu3s79u4rKr9npA/X5ukbjOvK4NQCCJxObOjUDOcQoUITLmWFPDZsGseO45QTtBzyCYWTkCAQ+QHZRjg5t4LtaK5Tb6CWwZd6+gB07mFIuwBKa3kuEwu4A8kQN4BJKVOIUYjBSJXn3pdYu/jYTw7L+OEJ6Ti109uwuP6iH33gkezWf9q2jdWdlE72hUOe6vpHr18SXRl60V2uNN7/p9+XgecGEXpltmznqKTxhaSd0jkNPyZUCyt31QWwPnBQ6rBWAOWERuwSTkiOjsVRDuohgEyNQY8ELH6rVZBtAiVePDSCel5Zs6gVMYZmpjH5O51J3LYuDuAysohsR1kLnoN+Bp7TGkhBkNhBCqBIg7IuXGta1yJX3XGFBBt8yWRv/oy7LtWdUBzS21BzHfMk1oN4Olx/4G3zN27/6nbpB/ADkK7Pe8tSWb9iAYCQlgHsCDI6lZQ4jEBpLOSUB3CysA5OwiZAPz55MoFrIoNIDWDNw8gF7BUBqLMbJGCGuSngqDOJs6AY2xMQNgFkAlTnFLJFjHYiD+BrZAGcmJhDMzu5DmFh0UhI3dNdbQ3SCivlMexCunv/gEzsnZSn7n5arvqbd9cXU9WPoYnbrFd1xMFxCBAIey/OYer3gScOYSR5ZMOqBfL7V54lmRTm4Lta5MLTTQBGEXw/jXWCJoAUHOVjWKSBSJGBakhyzSARagmM7KUcYId6aVi3AlUHrMEBAJQIwske5YpZCjYEeUJ9AUQgIA3lgPqIHy7oIDaXpCsawigoTiO2j+fsI25WydnCxRL8E1g9PIIp7KPjMTmOZ+nf1i9TkAvCdeFL4Nj6LD5AOWckRyEAjT5Y479jegJbuU9g2RVApQeTPEoA4s5dR9XxQ8dLFOS9qSEi9fV1um/wYuwRzOFM0c8FZzzjfygAFuEsIoUoUxgkyQZJVhaCc3UQmSGtI5vEgJSCLIUsgwKlCpmgJowrIjXgKbUCnnPxSXoi44mk9A+NKdAZRJrBLOUy5IA2yBJcvZyUgyuJxRE2Hl1b3x3fGOcyMgxBdkRyFAIEYVAvuap+3boVY4Rdb9QsmGho8ueoZ1QwgjW5qzjC8mTFknbpwb68FMpA7yGNk+xzd7GsTINvc9MIZQegJkY4pCDIPxSCmE9E0CBQ8OxKBUu+YWn5vEb+Gv5O5KHfn4tNcMcy7iBSxo1tWcAEoxBXIWiSjLBdCJZsk3dR7OJbwCWBiGV/Y3uj3xGQtx7CUQjAZ0LfoStPKifUv7mvr07uRH8yGpgDl4CrgrSTPGsiAqDTGePPAmOQ/o9jy1eGiOsgZl2rKMurB5C/TfGTvJ3takE8CI6UF5hIVbKQ9hPQ7zVQBMBmvACi0JGshnCm98dRwU8NgzdAWWoYHgopRBAHJUc9Tf/efqzv7C570au0+etIZSerNQ6/LACqUUYBR2zhmLcBwCPINTqd0juBzwWkuecfyxG1TFmWMx/V/7G+sGoIKEN3sk4GwZHknvlEOu5RpJNC8Ju4xuo86scCKMFtZ+hOIyjLxHfxwUqI2Uul+Fi8oJkO+XIUBTh/8xkd6PQGL4GFRMAf6h2VtmhEEhD4aLmjYEZE4OikKsiJGVVrrx9uC0PkIHk3PJsMhCMa5UkZFOjWN2GDLEUqFFBQccSyMC9YSavhN8tRvfN4iVyGAvEZWEVraF1Tk4Ei47ALTGLHEbVBoIDKE353qBKuMFDEMTLASVprv/E8HW/+7s0Nstr1YKDRt/rF+16S48/0qRYwAZ770oFB6RuNyTCMNRPTGewNWIDBhYJZFQJhnY5ajlyONC9sBl5s+T6O9fzTlrPIVvu4CigBScARaibf/FZgIhNEwlBpXGdhFmVZ+3oGAShEMbUJ4P7cti4D+SAJ2SQGITAGE3UMK5iOYxu5NARFIkAVpuxywCVL3740gNjGc886d+2DOx7c5Yh9Bfh6856gFvkz70/f718YvOqVf9ktT37pKSzZiiAL+Py5DnASahWNLehvTcoeLOBQBODHNgBx5XCqa9OwC1DqV4MRyTkKERgK9NlvPKsHyKKVfVBLwM10OhhYCRegUmEQ5xmollQl+TwUAFnOUAniCRqz2iPC8N60F9CukIN6eP6nL5Dz/wQq7VDu0cze/Ae4W/rsR5mPc0ewgOz7018L9fivOvjwQXnqK1shSSHAosEnH//AOehEj2x97gh0/By2gcX0LHw4+rlZJJ0wHIG0xiWwbDtZBgNDOVtIeTeRBL2qH/scR5NIu+1zKweQtIGpuIYvZSHIRJMzSMQGma9sBW1QGARu6bNy1RDuZ0x5oaMF6ilYw57DIyjtkx13bpMIglk2bF5zudcV+Dvc9Y/x0VuZJ5j771f3wNzfXz7z4q3XBxd57zjx3IA8dN0jWG6lAKOKRz7+wU2yZkmLPAv9P8Zl4dnD6CpK/1wEuq2pXpoxOZMm2ikYg2JYpuXgcejjcBJF4S0kkMwIJlDx0ZFKsJnEo0EPA0ytgDzqGMQLzjQitVC+jyPj/7kSCTGEhiAafdRQhGsMTlFVE/IJNQTWZzleb8YM4wTsAK8cG1VKAte2XHnXVbLqgmWSO1G85XMb/uLL5onm53teEeC2Z267KLTE+6P0RDJ4/zUPyhQ8fh5Y0P7blZvk7HULZNfLx7D0SxKdy0BP7VOd5MHOP/3URQgLg/tVgYOY/HRZ7viXn1HjkjPX9uBI8kzfAUevIdVqBCIyoDHVJNAq+bl2Ar54xvq2+Ri3MUDGCQ1E+/vGpQ/2h2WdTUJLoe5ObiGWacSgkcqReF6yB0YptzaHZQwC4b7ecalAHogujsrv/uMHpbG7oRg/lrnyy+d++dH5AT/eb75ufP33r2+UJfJ9T9jT+fiWn8jQc0NSwdNccdFGedsZS+Rl2NF7ByYxumBN459Cyah3PVgShp1Kax+NRgTYSweHZNfeflm5uE2aEJ/H4pQNODq5VAzJMoM3Q1DHwvxAe+CHC0yErQ+vcbJJEEDj9AIiGvcJJj8nKWfM4dAE4v7xF8bSdEQkxUy9zjKzPvrMCBkDwImA7ZjHQAsjqVluKicTgzFZefkKD8xe559+xRn/vvNbO7n50Jwn4Pg8pcWVm3xt3tU/v3eXHHnsiELr/NOWyuUXrJJjfaNyGOTci/VgSLqVAVskgBHB3Z2NGF1U+fjsRljbDU2BAuAC8l0zxM0BVICjXQ1HOOolCnuab5rmLawq5kjKoGWt8rwLCkVx71YsPTMNEzBlEL09YM5kHcwPtmfOlCVwJxNuar2sKyo9HbAEI4S89ydHZds9P5dIR3BJsM3zBav4nB/mBQFu/M8be7wNvmunMM9v1z/vUiFuYVeDfOhdb5HJiWnZf3hYRz67lWTWBhBJahc6kCNZqQK6izy3byiu1KILXjiVvNn7r9HnKbBRVafJgEe+OM+5XaxuGatHsACqiiyHErwH/+1EO0M3EIzAZwwAZQS9jgOq2KdWfVOL1IMUKsH9DYAEKxY2SgMjiMHWXgTyD788JsFG/x/e9NNPrbLvM5fHeUEAT7NcEm2rbzj6o6M61YsC1GXnrcHMHpE9+/vBtwEUdjyBqB+MVGRyRdA2AIDqmgu7RigSQFh7cf+Q2uu7MFeAlVnVTuTyOqztDPtIiDHxaH9OnuglvUyE4Am+6FBiOBrnACQ5IwnleU0/dhtWu0QiJq2LIwVSbkVLnFm2oEm1lGKsIPu+vx8IEAyWI65LtcIcf80LAlR87rdSGBqGv59SNoM81yxr052+uSk0RzV7zmUPTZzTP9+IiB9K4wQxcEB5cyZXloPHRqQRK4ZGEBRKUn8yoSKSgml29skCBkIsZorOvqLnmo26SjngjAoAWTuwSWUGozkPNVSx51X3nNWE3pMUxdCTHAJNpmEkagISRUEFuOp5/8/7JQc7hwSq58+qOWen84IAnqB7SRbC0PRIAgMcAhJ0Y7pfB4Y5vRrxfYjoYZCnCzs8QexT4JMHNwEByPvpGOLIdkMyH4ZQNo1YgU4sFkHEUViQahCiBIBSEOT/si79lRdNAcMaRNoYeoYf5Os8KpV5nfZNeaKfKUFawvUMiN9EAJKDFFYYzYA9eIJmK7zXaea3mjUvhiDwRY+u4Udaj0RgA5bqwh1BYEcIFsBFC1oQdIE1gEE66YrNZLIae2+Aj0qEicsrR06MgypgsQjECDB0i6BX3ozjTAIkmG++UW3mgjlh/qtQZFYBA3p8459mYsoj9ZaFknaBBjyjeZjXNMqfaEfr84tt6m8gLtqhc4nYSmMWFyKEmjkvg3FeEAATPAd99T4JgBS63Em1m5OYMsqmUJyWowBqb/84AB6AulcnDLNqguGHI4YD2mzuSB3dLUNw+zbCWbR+RRdGJELEgCz0BNJ0C9yxtAWMQEBOJXvch0CcAZpFvpllw0mBjR/GLWzBDsNWBTo8QxDYyplAMYxctkVxcaYum35N4jPjH2XMIlYsmwMLZHuY9IqwN7+UkoWp11Sbk5/zggCY4LEtHAhd3bamTWL7JmUAxpU+rP2zfHGr7D04jA6F+odeSmBlrkRqEhL+lFrauDQbfQMMwWI4FlcKT4Kncs+A7q4mjCwwDEKEvW16XAHDttRmj2tKQfQ32AgIEIGCn3o/PUdhIooGftLkjKgihpfFsAA1rY6sAbiZ+1iA1zy94evBjK2bxPa5plAGlsw4HEe8cduKFolgsYupyeJOu9xcHucHAXLu54v5YmXtu9e4j/34qOQQjPnwk3thBNognZ3NMgyE4KZM6o8nIC1o5qB6pTMFGZtIKcRI6rkdbLFckB9gi1jdyg2uZPoPaItnNJCP3kFQCmoaVMdIxg2tRcMENLCAnj2yGs705UwiOnoYBcS1hxhPqFG/cPEqboGd0LGUBaWhyqmLSKhMQtGULdsAN4hiPTpuRZOxR9CM9MMIpCuZwvC17t3rxFXCg6Tdz88l4O17zQcCuPyNrk94vC73BOLm2UEE2MHeCbl78GldgJE9TescHSs+SMonEYFkn84XGjANOeWcvHHME0jC3k6rX6VixVvYcLDflEfNO3mBpFkTjpQC7B884yhnnq3rq42f1AHX6IBi4GkDZAHy8goEV1zSxLpQFvQ34waKYEcauYzyRC51XqGsvgcQYhILSuSqeRc2wrkBXtEn8IFkOXdpzhHgxp9etyHQ4P7d4V3Dsh0TPlwFABSjPQiTL/k3RxY7hwIWgcBzAoFHBopwZHMruAC0Bj9Go84HrGSUTPsgWXOhBpYlIAgTAuYkcCwo4aoBJTuaJe1vAt5A7+R1aySjnFoY0EQecYN08QYQd4AD2AUWisRJHotWF/GDQFeqAUTm4NZnwD3oGuZDqSMJFInC346vbxdMHJF1ly6/JPc72fNki2zVB5qjrzlHgHBT5NJwfcD3yvf2YsHHIgS4sFx95Zk6mp6G23cMMf9EAvrdOWIo0GnwhwU7ysq0ohkXLEk6AINrYwgUmYZxhs4XOm7MHsIg90QgAhhwtYU4/uBvxRDzNXPK26jpGLBSJ9LMbwqWYBN4HnuWEOciTCUxHwEQRraW5w5lKqla91PExfMQ6Awt54rmXN+IQU8H+qbEDbFiz4OvyGlXrnNJQ+kK3O7/bQSADeCUSrEq8eNc8Nklixe2YH3eDtm7v08aQ/ChwyBELZ98mW7fBISlKQhgjPotYKp3Fuv1crlWqm4cXSXIAAQAEwM1MGGLzWoyB0LCXLeyiQmzrpuypgTOZ07M6QwlQP7MJWtIc7aycQPTNYyRjWbd8F9Q5sAmkuo8CgDo6lQCqyAyUjsBn8IsJsxkAsWiTJMcwtpHCDat+mWNeZq5+55zCoDN1us4d66M0c0eZYw/TawqYbODOJyRvAASdgiDyhWGgycqG1YvVFdxHlI5EeAnO4/IK/AZLILQyIhb8lm2Q+GNo1RVQbSlo5ht6r8BvI0wppstZDAHgxsWhcDjKIWxZxZxtRDOQKbwR0pD1fIEQtV8GM4L4Ieg51BlBTRMxFHlkIIGEIaWRJiwcAWIqwIl2Beem89V5FQ0ILLH4+XkxjlNc44A6AKfWvMAJALCB9WO06rZqUzWYFaSyoFLQLZhFe/6iFd1+rA/gPCqCsK+42r+PXV5m4567W4CGR/2M9U+IgTVPp7biKC4wHLWnx0ebqGByhtkM8o6AFDDaiiHMA/WSQs5CFxKGoxQGsNMJuqURAS2zHuYo94IpfiLhIgWAywuCWqgrIpkg/gBhKBMAecxAhzmNs05AsC7j/FrRqgP+nv/CObQHRyE0GdIOTu6Asi7AUkCk0ddgQvdw98koXSvcnJIM2YH8QXUJK/9RqBonyqPZXg3QGgy9AquW+Tf+jnT22ybyZB8C2RWnp2rRxbEqCbyUqUMQFvhuKazp+qbqYDmDYK8ui7bxTug2CRC2KbB3ijDcLOLEialYDn0OdUA+CxzjgCesnfMHXBLsCkgMYzuPghC9/TtgHAEyyACLqj+RckfOf8OKh5VOyW5fm4HD95PBOGoBgA4ighIagkcdfZoVuDy7ZAUJCe/FHDmin0RRwMXLatFTS3NNpeMVqHZyGAZI1AaiZ72hRnSj4s8h6iq96ITqwAMzYE10VTND+UbM5sYwC9Am2iA7yPql2KqAr14btOcI0AuU/phsOC/YdM158jO/E6ZOh4T7gGQhHMo7cEcOgB8GHvxUnoOgC3Q9398NCGH4fOnBbAVm0S4wItdlKzBPjhpgxCh49BAhiezEn6aUW3lzb5sAV6vWOc8vDp71gVtC+0hi7nKJvAcpAScEZQBkKnnkxoYVdAAn+dEWMoMNDjp0rV44AAQvfmUFjnnf5wlAdgU8iPJh62nnLPD7Hedo5tucd+0K3N3XU/4Wjc6ZHogLoP7hqX/hUEZ2zchyQFsvQJkKEMwIq3kSKPHkJoBzylhB7EaCPk7LX8M7+IIpJWNvNW2Aqr1jyMTecQRMgMeNdjTelObGxAnAB8dsYof+CLAKJDOCJM4t3V85lHPZxmyrixc0kRY5hmfg2lLEVLRD88Ou4WvDrOLF9RLy8oWWfiWbulZ3yXtQAAPKF1iIPXdoedHP3Lvx+6Fb3ju0jwggL6c+5adt1wZagluLnqL55W8+cUeCHlFdGR6HOHfg5jqjZW3J7EuIClECvvxZBFHVwTfVGEJQxCwBJT4T5DhNUh2+a8f6vkk21YeS9j5prSOYlPBAhbycYY/1LKQgU0D7hbbsIQ7jmTeUr9A6C0sIjJgnGu72EUcC0IgPqGzTlqWNkvrslZpBaAblzRIsBMRxREPEByxjFnXsKfkf17SlQfcP/B9Z66tgHxjdMv8puu+fV1UFspGT7P/XKy1f7Y36Fnv9rkXeUOeENYHhMqEwAs4hdLjWBBiKCtZbNfGXTrT4ylJwyfAaeTcq6cAIxD1ck4Y5aJSFRwpXeuIpJSmQOO7WgDUjJMdYHv+DM4otmjnkLwDyhp74IYcgmfDngCgNvj4QIkCjViRpDUi4faI1AHgdV11Eu7AmgEd9RKCnOOHhkO1t5QtF6u5yiioxN5SrrCzkC49PX1o+sVvfeRbk3yq+UrzjgCvffGPbvloMHBeoCfcGF6O9QHXevyuFaDrK2ETWOT3+tuxVVsdeL/bBUMLYwq4dkAZglQZ6lgJ5Jj6dAlaAjeXymM+YQHaQol6B1gKo5B4zo0eqYqaRMwwFIMBJpxMSvuDF6zFA6HUR0EUrl8f3La+MH4j3w9B1QOhlbuU6eRTHkGTKrBgwoGUKRdLE4VS8UQ5Xz1SKlYPuPKVgwuuRC8AAAEGSURBVHi2o6ljqX6QeMfMC+T7Ow4BDFB+8fuGr90Q8q0utVSbPO1er6+z5Cl3AozdYOzdHk+13eWptrkCnnro/M2wzoUgFTLYIIiZwWD7mEyGkUuAqdpljX5zFyIAE7sC5/DkqJ0CFESFNUoiJczur1Yz1VKpAAUkhgLTUnSNV8vuSVD+YSDWmL/sGQZaDLjKleH6idaxm6+8GfvHOD/VDAL8Ol25WTZ7/Hf5I/UL64MlbylS31wfDoVCHqheYbxovdfjCxMlMFjd0L0ZlwT/jHoTgD8eFdCl5KmUsEpEMVfKuP2eab8/kM0lYJROZpKJ/kR+/OB46tG7H2VE6JvpzR6o/R74P7udrlNbQRi7AAAAAElFTkSuQmCC",
  GAME_OVER_BACKGROUND = "rgba(0, 0, 0, 0.8)",
  GAME_OVER_TEXT_COLOR = "#ffffff";
let gameOverElement = null,
  promotionIndicator = null,
  statusPill = null,
  statusPillState = null,
  statusPillTimeout = null,
  autoplayToggle = null,
  antidetectToggle = null,
  isWeakMoveDisplay = false,
  isAntidetectEnabled = false,
  isAutoplayEnabled = false;
function _qTrusted(e) {
  return !!e && true === e.isTrusted;
}
function algebraicToCoords(e) {
  if (!e || e.length < 2) return null;
  const t = e.charCodeAt(0) - "a".charCodeAt(0) + 1,
    n = parseInt(e[1], 10);
  return t < 1 || t > 8 || n < 1 || n > 8
    ? null
    : {
        file: t,
        rank: n,
      };
}
function parseUciMove(e) {
  if (!e || e.length < 4) return null;
  const t = e.substring(0, 2),
    n = e.substring(2, 4),
    o = e.length > 4 ? e[4] : null,
    r = algebraicToCoords(t),
    a = algebraicToCoords(n);
  return r && a
    ? {
        from: {
          square: t,
          ...r,
        },
        to: {
          square: n,
          ...a,
        },
        promotion: o,
      }
    : null;
}
function detectCastling(e) {
  if (!e) return null;
  const { from: t, to: n } = e,
    o = "e1" === t.square,
    r = "e8" === t.square;
  return o || r
    ? "e1" === t.square && "g1" === n.square
      ? {
          type: "kingside",
          color: "white",
          rookFrom: {
            square: "h1",
            file: 8,
            rank: 1,
          },
          rookTo: {
            square: "f1",
            file: 6,
            rank: 1,
          },
        }
      : "e1" === t.square && "c1" === n.square
        ? {
            type: "queenside",
            color: "white",
            rookFrom: {
              square: "a1",
              file: 1,
              rank: 1,
            },
            rookTo: {
              square: "d1",
              file: 4,
              rank: 1,
            },
          }
        : "e8" === t.square && "g8" === n.square
          ? {
              type: "kingside",
              color: "black",
              rookFrom: {
                square: "h8",
                file: 8,
                rank: 8,
              },
              rookTo: {
                square: "f8",
                file: 6,
                rank: 8,
              },
            }
          : "e8" === t.square && "c8" === n.square
            ? {
                type: "queenside",
                color: "black",
                rookFrom: {
                  square: "a8",
                  file: 1,
                  rank: 8,
                },
                rookTo: {
                  square: "d8",
                  file: 4,
                  rank: 8,
                },
              }
            : null
    : null;
}
function getPromotionSymbol(e, t) {
  const n = {
      white: {
        q: "\u2655",
        r: "\u2656",
        b: "\u2657",
        n: "\u2658",
      },
      black: {
        q: "\u265B",
        r: "\u265C",
        b: "\u265D",
        n: "\u265E",
      },
    },
    o = t ? "white" : "black";
  return n[o][e.toLowerCase()] || n[o].q;
}
function getBoardInfo() {
  const e = window._chPlatform || "chess.com",
    t = SELECTORS[e],
    n = queryFirst(t.board);
  if (!n) return null;
  const o = n.getBoundingClientRect();
  let r;
  if ("lichess" === e) {
    const e = n.closest(t.boardWrapper);
    r = !!e && e.classList.contains(t.flippedClass);
  } else
    r =
      n.classList.contains("flipped") ||
      n.hasAttribute("flipped") ||
      "true" === n.dataset?.flipped ||
      "black" === n.getAttribute("orientation");
  return {
    element: n,
    rect: o,
    squareSize: o.width / 8,
    isFlipped: r,
  };
}
function coordsToPixels(e, t, n) {
  const { squareSize: o, isFlipped: r } = n;
  let a, i;
  return (
    r
      ? ((a = (8 - e) * o + o / 2), (i = (t - 1) * o + o / 2))
      : ((a = (e - 1) * o + o / 2), (i = (8 - t) * o + o / 2)),
    {
      x: a,
      y: i,
    }
  );
}
function coordsToSquareCorner(e, t, n) {
  const { squareSize: o, isFlipped: r } = n;
  let a, i;
  return (
    r ? ((a = (8 - e) * o), (i = (t - 1) * o)) : ((a = (e - 1) * o), (i = (8 - t) * o)),
    {
      x: a,
      y: i,
    }
  );
}
function drawSquareHighlight(e, t) {
  const n = getBoardInfo();
  if (!n) return null;
  const o = algebraicToCoords(e);
  if (!o) return null;
  if (!svgElement || !document.contains(svgElement)) {
    createOverlayContainer(n.element);
    const e = n.rect;
    svgElement.setAttribute("viewBox", `0 0 ${e.width} ${e.height}`);
  }
  const r = coordsToSquareCorner(o.file, o.rank, n),
    a = n.squareSize,
    i = document.createElementNS("http://www.w3.org/2000/svg", "g");
  i.classList.add("_1rm");
  const l = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  l.setAttribute("x", r.x),
    l.setAttribute("y", r.y),
    l.setAttribute("width", a),
    l.setAttribute("height", a),
    l.setAttribute("fill", t),
    i.appendChild(l);
  const s = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  s.setAttribute("x", r.x + 2),
    s.setAttribute("y", r.y + 2),
    s.setAttribute("width", a - 4),
    s.setAttribute("height", a - 4),
    s.setAttribute("fill", "none"),
    s.setAttribute("stroke", isWeakMoveDisplay ? HIGHLIGHT_BORDER_WEAK : "rgba(0, 220, 255, 0.6)"),
    s.setAttribute("stroke-width", "2"),
    s.setAttribute("rx", "3"),
    i.appendChild(s);
  const d = svgElement.querySelector("._y6c");
  return d ? svgElement.insertBefore(i, d) : svgElement.appendChild(i), i;
}
function drawHighlights(e, t) {
  clearHighlights();
  const n = drawSquareHighlight(
    e,
    isWeakMoveDisplay ? "rgba(255, 165, 0, 0.3)" : HIGHLIGHT_COLOR_SOURCE,
  );
  n && currentHighlights.push(n);
  const o = drawSquareHighlight(
    t,
    isWeakMoveDisplay ? "rgba(255, 165, 0, 0.45)" : "rgba(0, 220, 255, 0.45)",
  );
  o && (o.classList.add("_xzc"), currentHighlights.push(o));
}
function clearHighlights() {
  currentHighlights.forEach((e) => {
    e && e.parentNode && e.parentNode.removeChild(e);
  }),
    (currentHighlights = []),
    svgElement && svgElement.querySelectorAll("._1rm").forEach((e) => e.remove());
}
function formatEvaluation(e) {
  if (!e)
    return {
      text: "...",
      color: "#fbbf24",
    };
  const { type: t, value: n } = e;
  if ("mate" === t)
    return {
      text: `${n > 0 ? "+" : ""}M${Math.abs(n)}`,
      color: n > 0 ? "#4ade80" : "#f87171",
    };
  if ("cp" === t) {
    const e = n / 100,
      t = Math.abs(e);
    let o;
    return (
      (o = t < 0.3 ? "#fbbf24" : e > 0 ? "#4ade80" : "#f87171"),
      {
        text: `${e > 0 ? "+" : ""}${e < 0 ? "-" : ""}${t >= 10 ? t.toFixed(0) : t.toFixed(1)}`,
        color: o,
      }
    );
  }
  return {
    text: "?",
    color: "#fbbf24",
  };
}
function updateEvalDisplay(e) {
  const t = getBoardInfo();
  if (!t) return;
  (currentEvaluation = e),
    (overlayContainer && document.contains(overlayContainer)) || createOverlayContainer(t.element);
  const { text: n, color: o } = formatEvaluation(e);
  (evalDisplayElement && document.contains(evalDisplayElement)) ||
    ((evalDisplayElement = document.createElement("div")),
    (evalDisplayElement.id = "_4fy"),
    (evalDisplayElement.style.cssText =
      "\n      position: absolute;\n      top: 8px;\n      right: 8px;\n      padding: 6px 9px;\n      background: rgba(0, 0, 0, 0.75);\n      border-radius: 4px;\n      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;\n      font-size: 14px;\n      font-weight: 600;\n      color: #ffffff;\n      pointer-events: none;\n      z-index: 101;\n      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);\n      transition: color 0.2s ease;\n    "),
    overlayShadow.appendChild(evalDisplayElement)),
    (evalDisplayElement.textContent = n),
    (evalDisplayElement.style.color = o);
}
function clearEvalDisplay() {
  (currentEvaluation = null),
    evalDisplayElement &&
      evalDisplayElement.parentNode &&
      (evalDisplayElement.parentNode.removeChild(evalDisplayElement), (evalDisplayElement = null));
}
function drawPromotionIndicator(e, t, n) {
  const o = getBoardInfo();
  if (!o) return;
  (overlayContainer && document.contains(overlayContainer)) || createOverlayContainer(o.element),
    clearPromotionIndicator();
  const r = algebraicToCoords(e);
  if (!r) return;
  const a = coordsToSquareCorner(r.file, r.rank, o);
  (promotionIndicator = document.createElement("div")),
    (promotionIndicator.id = "_wvp"),
    (promotionIndicator.style.cssText = `\n    position: absolute;\n    left: ${a.x + o.squareSize - 24 - 4}px;\n    top: ${a.y + 4}px;\n    width: 24px;\n    height: 24px;\n    background: ${PROMOTION_BACKGROUND};\n    border: 2px solid ${PROMOTION_BORDER};\n    border-radius: 4px;\n    display: flex;\n    align-items: center;\n    justify-content: center;\n    font-size: 18px;\n    line-height: 1;\n    pointer-events: none;\n    z-index: 102;\n    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);\n  `),
    (promotionIndicator.textContent = getPromotionSymbol(t, n)),
    overlayShadow.appendChild(promotionIndicator);
}
function clearPromotionIndicator() {
  promotionIndicator &&
    promotionIndicator.parentNode &&
    (promotionIndicator.parentNode.removeChild(promotionIndicator), (promotionIndicator = null));
}
function showGameOver(e, t) {
  const n = getBoardInfo();
  if (!n) return;
  (overlayContainer && document.contains(overlayContainer)) || createOverlayContainer(n.element),
    clearGameOver();
  let o = "";
  switch (e) {
    case "checkmate":
      o = t ? `Checkmate - ${t.charAt(0).toUpperCase() + t.slice(1)} wins` : "Checkmate";
      break;
    case "stalemate":
      o = "Stalemate - Draw";
      break;
    case "insufficient_material":
      o = "Draw - Insufficient Material";
      break;
    case "threefold_repetition":
      o = "Draw - Threefold Repetition";
      break;
    case "draw":
      o = "Draw";
      break;
    case "resignation":
      o = "Resignation";
      break;
    case "timeout":
      o = "Timeout";
      break;
    case "abandoned":
      o = "Game Abandoned";
      break;
    default:
      o = "Game Over";
  }
  (gameOverElement = document.createElement("div")),
    (gameOverElement.id = "_vws"),
    (gameOverElement.style.cssText =
      "\n    position: absolute;\n    bottom: 8px;\n    left: 50%;\n    transform: translateX(-50%);\n    padding: 8px 16px;\n    background: rgba(0, 0, 0, 0.8);\n    color: #ffffff;\n    border-radius: 4px;\n    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;\n    font-size: 14px;\n    font-weight: 600;\n    pointer-events: none;\n    z-index: 103;\n    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);\n    white-space: nowrap;\n  "),
    (gameOverElement.textContent = o),
    overlayShadow.appendChild(gameOverElement);
}
function clearGameOver() {
  gameOverElement &&
    gameOverElement.parentNode &&
    (gameOverElement.parentNode.removeChild(gameOverElement), (gameOverElement = null));
}
function showStatusPill(e, t = {}) {
  const n = getBoardInfo();
  if (!n) return;
  (overlayContainer && document.contains(overlayContainer)) || createOverlayContainer(n.element),
    clearStatusPill(),
    ("waiting" !== e && "_knh" !== e) || (clearArrow(), clearEvalDisplay());
  const o = "error" === e;
  (statusPill = document.createElement("div")),
    (statusPill.id = "_4i7"),
    (statusPill.style.cssText = `\n    position: absolute;\n    top: 8px;\n    right: 8px;\n    padding: 6px 12px;\n    background: rgba(0, 0, 0, 0.75);\n    border-radius: 4px;\n    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;\n    font-size: 12px;\n    font-weight: 500;\n    color: ${o ? "#ffffff" : "#fbbf24"};\n    pointer-events: ${o ? "auto" : "none"};\n    cursor: ${o ? "pointer" : "default"};\n    z-index: 101;\n    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);\n    display: flex;\n    align-items: center;\n    gap: 8px;\n    ${o ? "border: 1px solid rgba(255, 255, 255, 0.15); transition: background 0.2s ease;" : ""}\n  `);
  const r = document.createElement("span");
  if (
    ((r.style.cssText =
      "waiting" === e
        ? "\n      width: 8px;\n      height: 8px;\n      background: #f87171;\n      border-radius: 50%;\n      animation: _d3q 1.5s ease-in-out infinite;\n    "
        : "_knh" === e
          ? "\n      width: 8px;\n      height: 8px;\n      border: 2px solid transparent;\n      border-top: 2px solid #fbbf24;\n      border-right: 2px solid #fbbf24;\n      border-radius: 50%;\n      animation: _zmq 0.8s linear infinite;\n      box-sizing: border-box;\n    "
          : "\n      width: 8px;\n      height: 8px;\n      background: #f87171;\n      border-radius: 50%;\n    "),
    statusPill.appendChild(r),
    "waiting" === e)
  )
    statusPill.appendChild(document.createTextNode("Waiting for enemy move"));
  else if ("_knh" === e) statusPill.appendChild(document.createTextNode("Analyzing..."));
  else {
    const e = document.createElement("span");
    (e.textContent = t.error || "Analysis failed"),
      (e.style.cssText = "font-size: 10px; opacity: 0.7;"),
      statusPill.appendChild(e);
    const n = document.createElement("span");
    const reload = (t.error || "").includes("refresh");
 (n.textContent = reload ? "Refresh" : " Retry"),
      (n.style.cssText = "font-weight: 600; margin-left: 4px;"),
      statusPill.appendChild(n),
      statusPill.addEventListener("mouseenter", () => {
        statusPill.style.background = "rgba(0, 0, 0, 0.95)";
      }),
      statusPill.addEventListener("mouseleave", () => {
        statusPill.style.background = "rgba(0, 0, 0, 0.75)";
      }),
      statusPill.addEventListener("click", (e) => {
        e.preventDefault(),
          e.stopPropagation(),
          !!e &&
            true === e.isTrusted &&
            (reload
              ? location.reload()
              : (showStatusPill("_knh"), _qbus.dispatchEvent(new CustomEvent("_qr"))));
      });
  }
  overlayShadow.appendChild(statusPill),
    (statusPillState = e),
    "_knh" === e &&
      (statusPillTimeout = setTimeout(() => {
        "_knh" === statusPillState &&
          showStatusPill("error", {
            error: "Request timed out",
          });
      }, 15e3));
}
function clearStatusPill() {
  statusPillTimeout && (clearTimeout(statusPillTimeout), (statusPillTimeout = null)),
    statusPill &&
      statusPill.parentNode &&
      (statusPill.parentNode.removeChild(statusPill), (statusPill = null)),
    (statusPillState = null);
}
function createAutoplayToggle(e) {
  const t = getBoardInfo();
  if (!t) return;
  if (
    ((overlayContainer && document.contains(overlayContainer)) || createOverlayContainer(t.element),
    (isAutoplayEnabled = e),
    autoplayToggle && document.contains(autoplayToggle))
  )
    return void updateAutoplayToggleState(e);
  (autoplayToggle = document.createElement("div")),
    (autoplayToggle.id = "_r21"),
    (autoplayToggle.style.cssText =
      "\n    position: absolute;\n    top: 8px;\n    left: 8px;\n    padding: 6px 12px;\n    background: rgba(0, 0, 0, 0.75);\n    border-radius: 4px;\n    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;\n    font-size: 12px;\n    font-weight: 500;\n    color: #ffffff;\n    cursor: pointer;\n    display: flex;\n    align-items: center;\n    gap: 6px;\n    z-index: 1000;\n    user-select: none;\n    transition: background 0.2s ease;\n    pointer-events: auto;\n  ");
  const n = document.createElement("span");
  (n.className = "_vzw"),
    (n.style.cssText = `\n    width: 8px;\n    height: 8px;\n    border-radius: 50%;\n    background: ${e ? "#4ade80" : "#f87171"};\n    transition: background 0.2s ease;\n  `);
  const o = document.createElement("span");
  (o.textContent = "Autoplay"),
    autoplayToggle.appendChild(n),
    autoplayToggle.appendChild(o),
    autoplayToggle.addEventListener("mouseenter", () => {
      autoplayToggle.style.background = "rgba(0, 0, 0, 0.9)";
    }),
    autoplayToggle.addEventListener("mouseleave", () => {
      autoplayToggle.style.background = "rgba(0, 0, 0, 0.75)";
    }),
    autoplayToggle.addEventListener("click", (e) => {
      e.preventDefault(),
        e.stopPropagation(),
        !!e &&
          true === e.isTrusted &&
          _qbus.dispatchEvent(
            new CustomEvent("_qt", {
              detail: {
                enabled: !isAutoplayEnabled,
              },
            }),
          );
    }),
    overlayShadow.appendChild(autoplayToggle);
}
function updateAutoplayToggleState(e) {
  if (((isAutoplayEnabled = e), autoplayToggle)) {
    const t = autoplayToggle.querySelector("._vzw");
    t && (t.style.background = e ? "#4ade80" : "#f87171");
  }
}
function clearAutoplayToggle() {
  autoplayToggle &&
    autoplayToggle.parentNode &&
    (autoplayToggle.parentNode.removeChild(autoplayToggle), (autoplayToggle = null));
}
function createAntidetectToggle(e) {
  const t = getBoardInfo();
  if (!t) return;
  if (
    ((overlayContainer && document.contains(overlayContainer)) || createOverlayContainer(t.element),
    (isAntidetectEnabled = e),
    antidetectToggle && document.contains(antidetectToggle))
  )
    return void updateAntidetectToggleState(e);
  (antidetectToggle = document.createElement("div")),
    (antidetectToggle.id = "_gt2"),
    (antidetectToggle.style.cssText =
      "\n    position: absolute;\n    top: 8px;\n    left: 100px;\n    padding: 6px 12px;\n    background: rgba(0, 0, 0, 0.75);\n    border-radius: 4px;\n    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;\n    font-size: 12px;\n    font-weight: 500;\n    color: #ffffff;\n    cursor: pointer;\n    display: flex;\n    align-items: center;\n    gap: 6px;\n    z-index: 1000;\n    user-select: none;\n    transition: background 0.2s ease;\n    pointer-events: auto;\n  ");
  const n = document.createElement("span");
  (n.className = "_o3z"),
    (n.style.cssText = `\n    width: 8px;\n    height: 8px;\n    border-radius: 50%;\n    background: ${e ? "#4ade80" : "#f59e0b"};\n    transition: background 0.2s ease;\n  `);
  const o = document.createElement("span");
  (o.textContent = "AD"),
    antidetectToggle.appendChild(n),
    antidetectToggle.appendChild(o),
    antidetectToggle.addEventListener("mouseenter", () => {
      antidetectToggle.style.background = "rgba(0, 0, 0, 0.9)";
    }),
    antidetectToggle.addEventListener("mouseleave", () => {
      antidetectToggle.style.background = "rgba(0, 0, 0, 0.75)";
    }),
    antidetectToggle.addEventListener("click", (e) => {
      e.preventDefault(),
        e.stopPropagation(),
        !!e &&
          true === e.isTrusted &&
          _qbus.dispatchEvent(
            new CustomEvent("_qd", {
              detail: {
                enabled: !isAntidetectEnabled,
              },
            }),
          );
    }),
    overlayShadow.appendChild(antidetectToggle);
}
function updateAntidetectToggleState(e) {
  if (((isAntidetectEnabled = e), antidetectToggle)) {
    const t = antidetectToggle.querySelector("._o3z");
    t && (t.style.background = e ? "#4ade80" : "#f59e0b");
  }
}
function clearAntidetectToggle() {
  antidetectToggle &&
    antidetectToggle.parentNode &&
    (antidetectToggle.parentNode.removeChild(antidetectToggle), (antidetectToggle = null));
}
function drawCastlingRookArrow(e, t) {
  if (!e || !svgElement) return;
  const { rookFrom: n, rookTo: o } = e,
    r = calculateArrowPath(
      coordsToPixels(n.file, n.rank, t),
      coordsToPixels(o.file, o.rank, t),
      t.squareSize,
    ),
    a = document.createElementNS("http://www.w3.org/2000/svg", "line");
  a.setAttribute("x1", r.fromX),
    a.setAttribute("y1", r.fromY),
    a.setAttribute("x2", r.toX),
    a.setAttribute("y2", r.toY),
    a.setAttribute("stroke", "rgba(0, 200, 255, 0.7)"),
    a.setAttribute("stroke-width", 5),
    a.setAttribute("stroke-linecap", "round"),
    a.setAttribute("stroke-dasharray", "8,6"),
    a.classList.add("_y6c", "_ue7", "_ru6");
  const i = svgElement.querySelector("._y6c:not(._ue7)");
  i ? svgElement.insertBefore(a, i) : svgElement.appendChild(a),
    drawSquareHighlight(n.square, "rgba(0, 200, 255, 0.2)");
}
function createOverlayContainer(e) {
  removeOverlay();
  const t = e.getBoundingClientRect();
  let n;
  n =
    ("lichess" === (window._chPlatform || "chess.com") && e.closest(".cg-wrap")) || e.parentElement;
  let o = 0,
    r = 0;
  if (n) {
    const e = n.getBoundingClientRect();
    (o = t.left - e.left), (r = t.top - e.top);
  }
  (overlayContainer = document.createElement("div")),

    (overlayContainer.style.cssText = `\n    position: absolute;\n    top: ${r}px;\n    left: ${o}px;\n    width: ${t.width}px;\n    height: ${t.height}px;\n    pointer-events: none;\n    z-index: 100;\n  `),
    (overlayShadow = overlayContainer.attachShadow({
      mode: "closed",
    }));
  const a = document.createElement("style");
  (a.textContent = OVERLAY_SHADOW_CSS),
    overlayShadow.appendChild(a),
    (svgElement = document.createElementNS("http://www.w3.org/2000/svg", "svg")),
    svgElement.setAttribute("width", "100%"),
    svgElement.setAttribute("height", "100%"),
    svgElement.setAttribute("viewBox", `0 0 ${t.width} ${t.height}`),
    (svgElement.style.cssText =
      "\n    position: absolute;\n    top: 0;\n    left: 0;\n    overflow: visible;\n  ");
  const i = document.createElementNS("http://www.w3.org/2000/svg", "defs"),
    l = document.createElementNS("http://www.w3.org/2000/svg", "filter");
  l.setAttribute("id", "_smc"),
    l.setAttribute("x", "-100%"),
    l.setAttribute("y", "-100%"),
    l.setAttribute("width", "300%"),
    l.setAttribute("height", "300%");
  const s = document.createElementNS("http://www.w3.org/2000/svg", "feGaussianBlur");
  s.setAttribute("stdDeviation", "4"), s.setAttribute("result", "coloredBlur");
  const d = document.createElementNS("http://www.w3.org/2000/svg", "feMerge"),
    c = document.createElementNS("http://www.w3.org/2000/svg", "feMergeNode");
  c.setAttribute("in", "coloredBlur");
  const g = document.createElementNS("http://www.w3.org/2000/svg", "feMergeNode");
  g.setAttribute("in", "SourceGraphic"),
    d.appendChild(c),
    d.appendChild(g),
    l.appendChild(s),
    l.appendChild(d),
    i.appendChild(l);
  const u = document.createElementNS("http://www.w3.org/2000/svg", "filter");
  u.setAttribute("id", "_3oi"),
    u.setAttribute("x", "-100%"),
    u.setAttribute("y", "-100%"),
    u.setAttribute("width", "300%"),
    u.setAttribute("height", "300%");
  const p = document.createElementNS("http://www.w3.org/2000/svg", "feGaussianBlur");
  p.setAttribute("stdDeviation", "6"), p.setAttribute("result", "coloredBlur");
  const A = document.createElementNS("http://www.w3.org/2000/svg", "feMerge"),
    m = document.createElementNS("http://www.w3.org/2000/svg", "feMergeNode");
  m.setAttribute("in", "coloredBlur");
  const f = document.createElementNS("http://www.w3.org/2000/svg", "feMergeNode");
  f.setAttribute("in", "coloredBlur");
  const y = document.createElementNS("http://www.w3.org/2000/svg", "feMergeNode");
  y.setAttribute("in", "SourceGraphic"),
    A.appendChild(m),
    A.appendChild(f),
    A.appendChild(y),
    u.appendChild(p),
    u.appendChild(A),
    i.appendChild(u);
  const h = document.createElementNS("http://www.w3.org/2000/svg", "marker");
  h.setAttribute("id", "_75s"),
    h.setAttribute("markerWidth", "14"),
    h.setAttribute("markerHeight", "10"),
    h.setAttribute("refX", "12"),
    h.setAttribute("refY", "5"),
    h.setAttribute("orient", "auto"),
    h.setAttribute("markerUnits", "strokeWidth");
  const b = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
  return (
    b.setAttribute("points", "0 0, 14 5, 0 10, 3 5"),
    b.setAttribute("fill", ARROW_COLOR),
    h.appendChild(b),
    i.appendChild(h),
    svgElement.appendChild(i),
    overlayShadow.appendChild(svgElement),
    n
      ? ("static" === window.getComputedStyle(n).position && (n.style.position = "relative"),
        n.appendChild(overlayContainer))
      : ((e.style.position = "relative"), e.appendChild(overlayContainer)),
    boardResizeObserver && boardResizeObserver.disconnect(),
    (boardResizeObserver = new ResizeObserver(() => {
      handleResize();
    })),
    boardResizeObserver.observe(e),
    createAutoplayToggle(isAutoplayEnabled),
    createAntidetectToggle(isAntidetectEnabled),
    svgElement
  );
}
function calculateArrowPath(e, t, n) {
  const o = t.x - e.x,
    r = t.y - e.y,
    a = Math.sqrt(o * o + r * r),
    i = o / a,
    l = r / a,
    s = 0.3 * n,
    d = 0.35 * n;
  return {
    fromX: e.x + i * s,
    fromY: e.y + l * s,
    toX: t.x - i * d,
    toY: t.y - l * d,
  };
}
function drawArrow(e, t) {
  const n = getBoardInfo();
  if (!n) return;
  const o = algebraicToCoords(e),
    r = algebraicToCoords(t);
  if (!o || !r) return;
  if (!svgElement || !document.contains(svgElement)) {
    createOverlayContainer(n.element);
    const e = n.rect;
    svgElement.setAttribute("viewBox", `0 0 ${e.width} ${e.height}`);
  }
  clearArrow(), drawHighlights(e, t);
  const a = calculateArrowPath(
      coordsToPixels(o.file, o.rank, n),
      coordsToPixels(r.file, r.rank, n),
      n.squareSize,
    ),
    i = document.createElementNS("http://www.w3.org/2000/svg", "line");
  i.setAttribute("x1", a.fromX),
    i.setAttribute("y1", a.fromY),
    i.setAttribute("x2", a.toX),
    i.setAttribute("y2", a.toY),
    i.setAttribute("stroke", isWeakMoveDisplay ? ARROW_COLOR_WEAK : "rgba(255, 255, 255, 0.9)"),
    i.setAttribute("stroke-width", "8"),
    i.setAttribute("stroke-linecap", "round"),
    i.setAttribute("stroke-dasharray", "8,16"),
    i.classList.add("_y6c"),
    svgElement.appendChild(i),
    (currentArrow = i);
}
function clearArrow() {
  currentArrow &&
    currentArrow.parentNode &&
    (currentArrow.parentNode.removeChild(currentArrow), (currentArrow = null)),
    svgElement && svgElement.querySelectorAll("._y6c").forEach((e) => e.remove()),
    clearHighlights(),
    clearPromotionIndicator();
}
function removeOverlay() {
  boardResizeObserver && (boardResizeObserver.disconnect(), (boardResizeObserver = null)),
    overlayContainer &&
      overlayContainer.parentNode &&
      overlayContainer.parentNode.removeChild(overlayContainer),
    (overlayContainer = null),
    (overlayShadow = null),
    (svgElement = null),
    (evalDisplayElement = null),
    (currentArrow = null),
    (currentHighlights = []),
    (currentEvaluation = null),
    (promotionIndicator = null),
    (gameOverElement = null),
    statusPillTimeout && (clearTimeout(statusPillTimeout), (statusPillTimeout = null)),
    (statusPill = null),
    (statusPillState = null),
    (autoplayToggle = null),
    (antidetectToggle = null);
}

function publishOverlayHandles() {
  globalThis.KnightlineOverlay = {
    host: () => (overlayContainer && overlayContainer.isConnected ? overlayContainer : null),
    pills: () => [autoplayToggle, antidetectToggle].filter((el) => el && el.isConnected),
  };
}
function showBestMove(e, t) {
  if (!isOverlayVisible) return;
  const n = parseUciMove(e);
  if (!n) return;
  drawArrow(n.from.square, n.to.square);
  const o = detectCastling(n);
  if (o) {
    const e = getBoardInfo();
    e && drawCastlingRookArrow(o, e);
  }
  if (n.promotion) {
    const e = 8 === n.to.rank;
    drawPromotionIndicator(n.to.square, n.promotion, e);
  } else clearPromotionIndicator();
}
function handleWaiting(e) {
  _log("[Knightline ] Waiting for opponent...", e.detail), showStatusPill("waiting");
}
function handleAnalysisResult(e) {
  _log("[Knightline ] Received analysis event:", e.detail);
  const { bestMove: t, evaluation: n, fen: o, isWeakMove: r } = e.detail;
  (isWeakMoveDisplay = !!r),
    clearStatusPill(),
    t &&
 (_log(""),
      _log("Next move to play:", t),
 _log("")),
    clearGameOver(),
    t && (_log("[Knightline ] Drawing arrow for move:", t), showBestMove(t, o)),
    n && (_log("[Knightline ] Updating evaluation:", n), updateEvalDisplay(n));
}
function handleGameOver(e) {
  const { reason: t, winner: n } = e.detail;
  clearArrow(), clearEvalDisplay(), showGameOver(t, n);
}
function handleClearOverlay() {
  clearArrow(), clearEvalDisplay(), clearPromotionIndicator(), clearGameOver(), clearStatusPill();
}
function handleClearAnalysis() {
  clearArrow(), clearEvalDisplay();
}
function handleError(e) {
  clearArrow(), clearEvalDisplay();
  const t = e.detail || {};
  false !== t.canRetry
    ? showStatusPill("error", {
        error: t.error,
      })
    : clearStatusPill();
}
function handleSettingsChange(e) {
  const t = e.detail;
  if (false === t.extensionEnabled) return void removeOverlay();
  void 0 !== t.analysisEnabled &&
    ((isOverlayVisible = t.analysisEnabled),
    isOverlayVisible || (clearArrow(), clearEvalDisplay()));
  const n = "function" != typeof isAnalyzablePage || isAnalyzablePage();
  void 0 !== t.autoplayEnabled &&
    (n ? createAutoplayToggle(t.autoplayEnabled) : updateAutoplayToggleState(t.autoplayEnabled)),
    void 0 !== t.antidetectEnabled &&
      (n
        ? createAntidetectToggle(t.antidetectEnabled)
        : updateAntidetectToggleState(t.antidetectEnabled));
}
function handleResize() {
  if (!svgElement || !overlayContainer) return;
  const e = getBoardInfo();
  if (!e) return;
  const t = e.rect;
  let n;
  if (
    (svgElement.setAttribute("viewBox", `0 0 ${t.width} ${t.height}`),
    (n =
      ("lichess" === (window._chPlatform || "chess.com") && e.element.closest(".cg-wrap")) ||
      e.element.parentElement),
    n)
  ) {
    const e = n.getBoundingClientRect(),
      o = t.left - e.left,
      r = t.top - e.top;
    (overlayContainer.style.top = `${r}px`),
      (overlayContainer.style.left = `${o}px`),
      (overlayContainer.style.width = `${t.width}px`),
      (overlayContainer.style.height = `${t.height}px`);
  }
}
function removeRateLimitOverlay() {
  const e = document.getElementById("_p6k");
  e && e.remove();
}
function handleRateLimit() {}
function initOverlay() {
  _log("[Knightline Overlay] Initializing overlay system..."),
    _qbus.addEventListener("_qa", handleAnalysisResult),
    _qbus.addEventListener("_qc", handleClearOverlay),
    _qbus.addEventListener("_qca", handleClearAnalysis),
    _qbus.addEventListener("_qw", handleWaiting),
    _qbus.addEventListener("_xj3", handleError),
    _qbus.addEventListener("_qs", handleSettingsChange),
    _qbus.addEventListener("_vws", handleGameOver),
    _qbus.addEventListener("_qrl", handleRateLimit),
    _qbus.addEventListener("_qz", () => showStatusPill("_knh")),
    _qbus.addEventListener("_qng", () => {
 _log("[Knightline Overlay] New game detected - removing overlay for fresh start"),
        removeOverlay();
    }),
    window.addEventListener("resize", handleResize),
    chrome.storage.onChanged.addListener((e, t) => {
      "local" === t &&
        false === e.extensionEnabled?.newValue &&
        (removeOverlay(), removeRateLimitOverlay());
    }),
    window.addEventListener("beforeunload", () => {
      removeOverlay(), removeRateLimitOverlay();
    }),
    _log("[Knightline Overlay] Overlay initialization complete");
}
publishOverlayHandles();
initOverlay();
