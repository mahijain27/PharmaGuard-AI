from train import run_pipeline

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description='Pharma Authenticity Pipeline')
    parser.add_argument('--no-cnn',      action='store_true', help='Skip CNN training')
    parser.add_argument('--cnn-epochs',  type=int, default=15, help='CNN training epochs')
    args = parser.parse_args()

    run_pipeline(run_cnn=not args.no_cnn, cnn_epochs=args.cnn_epochs)
