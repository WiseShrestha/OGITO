import { FormBuilder } from '@angular/forms';
import Feature from 'ol/Feature';
import { CustomDialogService } from '../custom-dialog.service';
import { CustomSketchLayerFormComponent } from './custom-sketch-layer-form.component';

describe('CustomSketchLayerFormComponent', () => {
  it('uses read-only field values when reevaluating conditions after an edit', () => {
    const dialogService = jasmine.createSpyObj<CustomDialogService>(
      'CustomDialogService', ['raiseCustomDialogClosed']
    );
    const component = new CustomSketchLayerFormComponent(new FormBuilder(), dialogService);
    const reportType = {
      id: 'reportType', label: 'Report type', type: 'text' as const,
      readonly: true, default: 'inspection'
    };
    const description = {
      id: 'description', label: 'Description', type: 'text' as const, required: true,
      condition: { field: 'reportType', equals: 'inspection' }
    };
    const feature = new Feature({ category: 'general' });
    component.startDialog({
      feature,
      layer: null,
      layerDefinition: {
        layername: 'Reports',
        groupname: 'Sketch layers',
        iconHeightPxl: 24,
        categories: [{ id: 'general', label: 'General', icon: '' }],
        fields: [reportType, description, { id: 'title', label: 'Title', type: 'text' }]
      }
    });

    expect(component.form.get('reportType')?.disabled).toBeTrue();
    expect(component.isFieldVisible(description)).toBeTrue();
    expect(component.form.invalid).toBeTrue();

    component.form.get('title')?.setValue('Park inspection');

    expect(component.isFieldVisible(description)).toBeTrue();
    expect(component.form.invalid).toBeTrue();

    component.form.get('description')?.setValue('Inspection complete');
    expect(component.form.valid).toBeTrue();
    component.submitDialog();
    expect(JSON.parse(feature.get('payload'))).toEqual({
      reportType: 'inspection',
      description: 'Inspection complete',
      title: 'Park inspection'
    });
    component.ngOnDestroy();
  });
});
