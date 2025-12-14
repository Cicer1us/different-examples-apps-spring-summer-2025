import os

def get_absolute_path_from_relative(relative_path):
    return os.path.abspath(os.path.join(os.getcwd(), relative_path))
