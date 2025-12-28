try:
    from .pipelines import DiffusionForcingPipeline
except ImportError:
    DiffusionForcingPipeline = None
