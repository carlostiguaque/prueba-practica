import { Test, TestingModule } from '@nestjs/testing';
import { AerolineaService } from './aerolinea.service';
import { AerolineaEntity } from './aerolinea.entity/aerolinea.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BusinessLogicException } from '../shared/errors/business-errors';

describe('AerolineaService', () => {
  let service: AerolineaService;
  let repository: Repository<AerolineaEntity>;

  const mockRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AerolineaService,
        {
          provide: getRepositoryToken(AerolineaEntity),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<AerolineaService>(AerolineaService);
    repository = module.get<Repository<AerolineaEntity>>(getRepositoryToken(AerolineaEntity));

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return all aerolineas', async () => {
    const aerolineas = [{ id: '1', nombre: 'A1', fechaFundacion: new Date() }];
    mockRepository.find.mockResolvedValue(aerolineas);

    const result = await service.findAll();
    expect(result).toEqual(aerolineas);
    expect(mockRepository.find).toHaveBeenCalledWith({ relations: ['aeropuertos'] });
  });

  it('should return an aerolinea by id', async () => {
    const aerolinea = { id: '1', nombre: 'A1', fechaFundacion: new Date() };
    mockRepository.findOne.mockResolvedValue(aerolinea);

    const result = await service.findOne('1');
    expect(result).toEqual(aerolinea);
    expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: '1' }, relations: ['aeropuertos'] });
  });

  it('should throw error if aerolinea not found', async () => {
    mockRepository.findOne.mockResolvedValue(null);

    await expect(service.findOne('999')).rejects.toThrow(BusinessLogicException);
  });

  it('should create a new aerolinea', async () => {
    const aerolinea = { id: '1', nombre: 'Nueva', fechaFundacion: new Date(Date.now() - 1000) };
    mockRepository.save.mockResolvedValue(aerolinea);

    const result = await service.create(aerolinea as AerolineaEntity);
    expect(result).toEqual(aerolinea);
    expect(mockRepository.save).toHaveBeenCalledWith(aerolinea);
  });

  it('should throw error if fechaFundacion is in the future on create', async () => {
    const futureAerolinea = { id: '1', nombre: 'Futura', fechaFundacion: new Date(Date.now() + 1) };
    await expect(service.create(futureAerolinea as AerolineaEntity)).rejects.toThrow(BusinessLogicException);
  });

  it('should throw error if nombre is empty on create', async () => {
    const emptyNombreAerolinea = { id: '1', nombre: '', fechaFundacion: new Date(Date.now() - 1) };
    await expect(service.create(emptyNombreAerolinea as AerolineaEntity)).rejects.toThrow(BusinessLogicException);
  });

  it('should throw error if nombre is only spaces on create', async () => {
    const spacesNombreAerolinea = { id: '1', nombre: '   ', fechaFundacion: new Date(Date.now() - 1) };
    await expect(service.create(spacesNombreAerolinea as AerolineaEntity)).rejects.toThrow(BusinessLogicException);
  });

  it('should update an existing aerolinea', async () => {
    const id = '1';
    const updated = { nombre: 'Actualizada', fechaFundacion: new Date(Date.now() - 1) };
    mockRepository.findOne.mockResolvedValue({ id, ...updated });
    mockRepository.update.mockResolvedValue(undefined);
    mockRepository.findOne.mockResolvedValue({ id, ...updated });

    const result = await service.update(id, updated as AerolineaEntity);
    expect(result).toEqual({ id, ...updated });
  });

  it('should throw error if fechaFundacion is in the future on update', async () => {
    const id = '1';
    const updated = { nombre: 'Futura', fechaFundacion: new Date(Date.now() + 1) };

    await expect(service.update(id, updated as AerolineaEntity)).rejects.toThrow(BusinessLogicException);
  });

  it('should throw error if nombre is empty on update', async () => {
    const id = '1';
    const updated = { nombre: '', fechaFundacion: new Date(Date.now() - 1) };

    await expect(service.update(id, updated as AerolineaEntity)).rejects.toThrow(BusinessLogicException);
  });

  it('should throw error if nombre is only spaces on update', async () => {
    const id = '1';
    const updated = { nombre: '   ', fechaFundacion: new Date(Date.now() - 1) };

    await expect(service.update(id, updated as AerolineaEntity)).rejects.toThrow(BusinessLogicException);
  });

  it('should throw error if aerolinea not found on update', async () => {
    const id = '999';
    const updated = { nombre: 'Actualizada', fechaFundacion: new Date() };
    mockRepository.findOne.mockResolvedValue(null);

    await expect(service.update(id, updated as AerolineaEntity)).rejects.toThrow(BusinessLogicException);
  });

  it('should delete an existing aerolinea', async () => {
    const id = '1';
    const aerolinea = { id, nombre: 'A1', fechaFundacion: new Date() };
    mockRepository.findOne.mockResolvedValue(aerolinea);
    mockRepository.delete.mockResolvedValue(undefined);

    await service.remove(id);
    expect(mockRepository.delete).toHaveBeenCalledWith(id);
  });

  it('should throw error if aerolinea not found on delete', async () => {
    mockRepository.findOne.mockResolvedValue(null);

    await expect(service.remove('999')).rejects.toThrow(BusinessLogicException);
  });
});
